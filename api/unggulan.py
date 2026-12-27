# Vercel Function (Python): 6 tool Unggulan yt-dlp, mode SINKRON.
#
# Kenapa beda dari mode lokal (server.js job async + polling)?
# Vercel Functions tidak punya proses latar/antrean persisten: tiap
# request hidup maks 300 detik (Hobby) dan /tmp 500 MB per instance,
# instance lain tidak bisa membaca file instance ini. Jadi di Vercel
# satu request = proses yt-dlp sampai selesai lalu file di-stream
# langsung ke pengguna dalam response yang sama (streamed response
# tidak kena cap 4,5 MB), file sementara dihapus setelahnya.
# Batas diturunkan jujur agar muat 300 detik + /tmp 500 MB:
#   mp4      <= 15 menit, hasil <= 200 MB
#   mp3      <= 15 menit, hasil <= 100 MB
#   playlist <= 5 item, tiap item <= 10 menit, total <= 150 MB
#   channel  <= 5 video terbaru, batas sama
#   subtitle/metadata sama seperti lokal.
# Mode lokal (node server.js) tetap async dengan batas lama yang
# lebih besar. Keamanan sama: consent + pernyataan hak wajib,
# anti-SSRF URL awal, spawn argv tanpa shell, --no-cookies, tanpa
# bypass DRM/privat/berbayar, opsi enum dari server.
# shortcut: rate limit in-memory per instance (serverless bisa
# banyak instance); naikkan ke store bersama bila skala publik besar.
import ipaddress
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import zipfile
from http.server import BaseHTTPRequestHandler
from urllib.parse import quote, urlparse
from urllib.request import Request, urlopen

LIMITS = {
    'mp4': {'max_duration': 900, 'max_bytes': 200 * 1024 * 1024, 'timeout': 240},
    'mp3': {'max_duration': 900, 'max_bytes': 100 * 1024 * 1024, 'timeout': 240},
    'playlist': {'max_duration': 600, 'max_items': 5, 'max_bytes': 150 * 1024 * 1024, 'timeout': 270},
    'channel': {'max_duration': 600, 'max_items': 5, 'max_bytes': 150 * 1024 * 1024, 'timeout': 270},
    'subtitle': {'timeout': 120},
    'metadata': {'timeout': 120},
}
_requests = {}
_lock = threading.Lock()
_sema = threading.Semaphore(2)


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


def _is_public_ip(ip):
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return False
    return not (addr.is_private or addr.is_loopback or addr.is_link_local
                or addr.is_multicast or addr.is_reserved or addr.is_unspecified
                or (isinstance(addr, ipaddress.IPv4Address)
                    and ipaddress.ip_address('100.64.0.0') <= addr <= ipaddress.ip_address('100.127.255.255')))


def validate_public_url(raw):
    text = str(raw or '').strip()
    url = urlparse(text)
    if url.scheme not in ('http', 'https') or not url.hostname:
        raise ApiError(400, 'URL tidak valid. Contoh yang benar: https://example.com/halaman')
    if url.username or url.password:
        raise ApiError(400, 'URL dengan username/password di dalamnya ditolak demi keamanan.')
    port = url.port or (443 if url.scheme == 'https' else 80)
    if port not in (80, 443):
        raise ApiError(400, 'Hanya port standar 80 (http) dan 443 (https) yang didukung.')
    host = url.hostname.lower().rstrip('.')
    if (host == 'localhost' or host.endswith(('.localhost', '.local', '.internal', '.home.arpa'))):
        raise ApiError(400, 'Alamat lokal/internal ditolak demi keamanan (anti-SSRF).')
    try:
        ipaddress.ip_address(host)
        if not _is_public_ip(host):
            raise ApiError(400, 'IP privat/reserved ditolak demi keamanan (anti-SSRF).')
        return text
    except ValueError:
        pass
    if not re.fullmatch(r'[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+', host):
        raise ApiError(400, 'Nama domain tidak valid. Contoh yang benar: example.com')
    ips = _resolve_doh(host)
    if ips is None:
        try:
            infos = socket.getaddrinfo(host, port, proto=socket.IPPROTO_TCP)
        except socket.gaierror:
            raise ApiError(400, 'Domain tidak bisa diresolusi. Periksa lagi alamatnya.')
        ips = {info[4][0] for info in infos}
    if not ips or not all(_is_public_ip(ip) for ip in ips):
        raise ApiError(400, 'Domain mengarah ke IP privat/reserved, ditolak demi keamanan (anti-SSRF).')
    return text


def _resolve_doh(host):
    """IP asli via Cloudflare DoH (sama seperti proxy Node Kelompok 23);
    None bila DoH tidak terjangkau -> fallback DNS sistem."""
    ips = set()
    try:
        for qtype in ('A', 'AAAA'):
            req = Request(
                f'https://cloudflare-dns.com/dns-query?name={quote(host)}&type={qtype}',
                headers={'accept': 'application/dns-json'})
            with urlopen(req, timeout=6) as res:
                data = json.loads(res.read().decode())
            if data.get('Status') == 3:
                raise ApiError(400, 'Domain tidak ditemukan (NXDOMAIN). Periksa lagi ejaannya.')
            for ans in data.get('Answer') or []:
                if ans.get('type') in (1, 28):
                    try:
                        ipaddress.ip_address(ans.get('data', ''))
                        ips.add(ans['data'])
                    except ValueError:
                        pass
    except ApiError:
        raise
    except Exception:
        return None
    return ips or None


def _rate_limited(ip):
    now = time.time()
    with _lock:
        recent = [t for t in _requests.get(ip, []) if now - t < 3600]
        if len(recent) >= 10:
            _requests[ip] = recent
            return True
        recent.append(now)
        _requests[ip] = recent
        if len(_requests) > 1000:
            _requests.pop(next(iter(_requests)))
        return False


def _ffmpeg_path():
    env = os.environ.get('FFMPEG_PATH')
    if env:
        return env
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return shutil.which('ffmpeg') or ''


def _base_args():
    args = [sys.executable, '-m', 'yt_dlp', '--ignore-config', '--no-cache-dir',
            '--no-cookies', '--no-warnings', '--socket-timeout', '30',
            '--retries', '2', '--fragment-retries', '2']
    ffmpeg = _ffmpeg_path()
    if ffmpeg:
        args += ['--ffmpeg-location', ffmpeg]
    return args


def _error_message(stderr):
    text = stderr or ''
    if re.search(r'sign in to confirm|not a bot|captcha', text, re.I):
        return 'Situs sumber menolak server ini (bot-check). Coba lagi nanti atau pakai URL dari situs lain; Toolsku tidak memakai cookie/login untuk melewatinya.'
    if re.search(r'private video|members[- ]only|join this channel|login required|sign in', text, re.I):
        return 'Konten itu privat/berbayar/butuh login. Tool ini hanya untuk konten publik, tanpa login/cookie pengguna.'
    if re.search(r'drm', text, re.I):
        return 'Konten itu dilindungi DRM dan tidak bisa diunduh. Tool ini tidak membypass DRM.'
    if re.search(r'unsupported url|no suitable extractor', text, re.I):
        return 'URL itu tidak didukung yt-dlp. Periksa lagi URL-nya, atau coba halaman media/playlist/kanal publik dari situs yang didukung.'
    if re.search(r'video unavailable|not available|removed|404|410', text, re.I):
        return 'Konten tidak tersedia di sumbernya (dihapus, dibatasi wilayah, atau URL salah).'
    lines = [l for l in text.splitlines() if 'error' in l.lower()]
    clean = re.sub(r'https?://\S+', '(url)', lines[-1])[:220] if lines else ''
    return 'yt-dlp gagal memproses URL itu.' + (' Pesan sumber: ' + clean if clean else ' Coba lagi nanti atau pakai URL lain.')


def _run(args, timeout):
    try:
        proc = subprocess.run(args, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        raise ApiError(504, f'Proses melebihi batas {timeout // 60} menit di Vercel dan dihentikan. Coba konten yang lebih pendek/kecil.')
    except FileNotFoundError:
        raise ApiError(503, 'yt-dlp tidak tersedia di server Toolsku (Vercel). Tool Local lain tetap bisa dipakai.')
    return proc.returncode, proc.stdout, proc.stderr


def _metadata(url, timeout):
    code, out, err = _run(_base_args() + ['--no-playlist', '-J', '--skip-download', url], timeout)
    if code != 0:
        raise ApiError(502, _error_message(err))
    try:
        data = json.loads(out)
    except ValueError:
        raise ApiError(502, 'Metadata dari situs sumber tidak bisa dibaca. Coba URL lain.')
    if not isinstance(data, dict):
        raise ApiError(502, 'Metadata dari situs sumber kosong. Coba URL lain.')
    return data


def _summary(data):
    heights = sorted({f['height'] for f in data.get('formats') or []
                      if isinstance(f.get('height'), (int, float)) and f['height'] > 0})
    return {
        'title': str(data.get('title') or '')[:300],
        'uploader': str(data.get('uploader') or data.get('channel') or '')[:200],
        'extractor': str(data.get('extractor_key') or data.get('extractor') or ''),
        'durationSeconds': round(data['duration']) if isinstance(data.get('duration'), (int, float)) else None,
        'uploadDate': data.get('upload_date') or '',
        'viewCount': data.get('view_count') if isinstance(data.get('view_count'), int) else None,
        'likeCount': data.get('like_count') if isinstance(data.get('like_count'), int) else None,
        'license': str(data.get('license') or '')[:120],
        'heights': heights,
        'subtitleLangs': list((data.get('subtitles') or {}).keys())[:60],
        'autoCaptionLangs': list((data.get('automatic_captions') or {}).keys())[:60],
        'description': str(data.get('description') or '')[:2000],
    }


def _safe_name(title, ext):
    base = re.sub(r'\s+', ' ', re.sub(r'[\\/:*?"<>|\x00-\x1f]', ' ', str(title or 'toolsku-unggulan'))).strip()[:80]
    return (base or 'toolsku-unggulan') + '.' + ext


def _list_files(directory):
    files = []
    for name in sorted(os.listdir(directory)):
        path = os.path.join(directory, name)
        if name.endswith(('.part', '.ytdl')) or name == 'hasil.zip':
            continue
        if os.path.isfile(path) and os.path.getsize(path) > 0:
            files.append((name, path, os.path.getsize(path)))
    return files


def _zip_files(files, zip_path, rename_srt=False):
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_STORED) as zf:
        for name, path, _size in files:
            arc = _safe_name(re.sub(r'\.[^.]+$', '', name), 'srt') if rename_srt else name
            zf.write(path, arc)
    return zip_path


def process(body, client_ip):
    """Inti sinkron; mengembalikan (status, headers, payload).
    payload: dict JSON, atau ('file', path, tmpdir) untuk di-stream."""
    if not isinstance(body, dict):
        raise ApiError(400, 'Data permintaan tidak valid.')
    tool, url = body.get('tool'), body.get('url')
    if tool not in LIMITS:
        raise ApiError(400, 'Tool Unggulan tidak dikenal.')
    if body.get('consent') is not True or body.get('rights') is not True:
        raise ApiError(400, 'Persetujuan pengiriman URL dan pernyataan hak memakai konten wajib dicentang sebelum proses dimulai.')
    if not isinstance(url, str) or not url.strip() or len(url) > 2000:
        raise ApiError(400, 'URL wajib diisi dan maksimal 2000 karakter.')
    url = validate_public_url(url)
    if _rate_limited(client_ip):
        raise ApiError(429, 'Batas 10 proses Unggulan per jam tercapai. Tunggu sebentar lalu coba lagi.')
    if not _sema.acquire(blocking=False):
        raise ApiError(429, 'Server sedang memproses unduhan lain. Coba lagi sebentar.')
    tmpdir = None
    try:
        limits = LIMITS[tool]
        if tool == 'metadata':
            data = _metadata(url, limits['timeout'])
            return 200, {}, {'ok': True, 'status': 'selesai',
                             'message': 'Metadata berhasil diambil dari situs sumber.',
                             'result': _summary(data)}
        tmpdir = tempfile.mkdtemp(prefix='toolsku-unggulan-')
        out_template = os.path.join(tmpdir, '%(id)s.%(ext)s')
        if tool == 'subtitle':
            langs = {'id': 'id', 'en': 'en', 'id-en': 'id,en', 'all': 'all'}.get(body.get('lang'), 'id,en')
            args = _base_args() + ['--no-playlist', '--skip-download']
            if body.get('auto') is True:
                args.append('--write-auto-subs')
            args += ['--write-subs', '--sub-langs', langs, '--sub-format', 'srt/vtt/best',
                     '--convert-subs', 'srt', '-o', out_template, url]
            code, _out, err = _run(args, limits['timeout'])
            files = _list_files(tmpdir)
            if not files:
                raise ApiError(404, 'Subtitle tidak tersedia untuk bahasa yang dipilih di sumbernya'
                               + (' (termasuk caption otomatis).' if body.get('auto') is True
                                  else '. Coba aktifkan caption otomatis atau bahasa lain.')
                               + (' ' + _error_message(err) if code != 0 else ''))
            if len(files) == 1:
                name = _safe_name(re.sub(r'\.[^.]+$', '', files[0][0]), 'srt')
                return 200, {'x-toolsku-message': quote(f'Subtitle berhasil diambil ({files[0][0]}).')}, \
                    ('file', files[0][1], tmpdir, name)
            zip_path = _zip_files(files, os.path.join(tmpdir, 'hasil.zip'), rename_srt=True)
            return 200, {'x-toolsku-message': quote(f'{len(files)} file subtitle berhasil diambil jadi ZIP.')}, \
                ('file', zip_path, tmpdir, 'subtitle.zip')
        if tool in ('mp4', 'mp3'):
            data = _metadata(url, 120)
            duration = data.get('duration') or 0
            if duration > limits['max_duration']:
                raise ApiError(400, f"Durasi konten {round(duration / 60)} menit melebihi batas tool ini di Vercel "
                               f"({limits['max_duration'] // 60} menit). Pilih konten yang lebih pendek.")
            args = _base_args() + ['--no-playlist', '--max-filesize', str(limits['max_bytes']),
                                   '--match-filter', f"duration <= {limits['max_duration']}",
                                   '-o', out_template]
            if tool == 'mp4':
                height = body.get('height') if body.get('height') in (0, 144, 240, 360, 480, 720, 1080) else 720
                fmt = f'bv*[height<={height}]+ba/b[height<={height}]/b' if height else 'bv*+ba/b'
                args += ['-f', fmt, '--merge-output-format', 'mp4', '--remux-video', 'mp4']
            else:
                bitrate = body.get('bitrate') if body.get('bitrate') in (64, 128, 192, 320) else 192
                args += ['-f', 'ba/b[height<=240][acodec!=none]/b[height<=480][acodec!=none]/ba/b',
                         '-x', '--audio-format', 'mp3', '--audio-quality', f'{bitrate}K']
            code, _out, err = _run(args + [url], limits['timeout'])
            files = _list_files(tmpdir)
            if code != 0 or not files:
                raise ApiError(502, _error_message(err)
                               + ('' if files else ' Tidak ada file hasil; ukuran/durasi mungkin melewati batas tool.'))
            name, path, size = max(files, key=lambda f: f[2])
            if size > limits['max_bytes']:
                raise ApiError(400, 'Hasil melebihi batas ukuran tool ini di Vercel dan dihapus. Pilih resolusi/bitrate lebih kecil.')
            ext = os.path.splitext(name)[1][1:].lower() or tool
            title = str(data.get('title') or '')[:120]
            return 200, {'x-toolsku-message': quote(f'{"Video" if tool == "mp4" else "Audio"} "{title}" berhasil diunduh dari situs sumber.')}, \
                ('file', path, tmpdir, _safe_name(data.get('title'), ext))
        # playlist / channel
        fmt_kind = 'mp4' if body.get('format') == 'mp4' else 'mp3'
        args = _base_args() + ['--yes-playlist', '--playlist-end', str(limits['max_items']),
                               '--ignore-errors', '--max-filesize', str(limits['max_bytes']),
                               '--match-filter', f"duration <= {limits['max_duration']}",
                               '-o', os.path.join(tmpdir, '%(playlist_index)02d-%(id)s.%(ext)s')]
        if fmt_kind == 'mp4':
            args += ['-f', 'bv*[height<=480]+ba/b[height<=480]/b',
                     '--merge-output-format', 'mp4', '--remux-video', 'mp4']
        else:
            args += ['-f', 'ba/b[height<=240][acodec!=none]/b[height<=480][acodec!=none]/ba/b',
                     '-x', '--audio-format', 'mp3', '--audio-quality', '192K']
        _code, _out, err = _run(args + [url], limits['timeout'])
        files = _list_files(tmpdir)
        if not files:
            raise ApiError(502, 'Tidak ada item yang berhasil diunduh. URL mungkin bukan playlist/kanal publik, '
                           f"semua item melewati batas durasi {limits['max_duration'] // 60} menit di Vercel, "
                           'atau situs menolak server ini. ' + _error_message(err))
        total = sum(f[2] for f in files)
        if total > limits['max_bytes']:
            raise ApiError(400, f"Total hasil {round(total / 1048576)} MB melebihi batas "
                           f"{limits['max_bytes'] // 1048576} MB di Vercel dan dihapus. Coba playlist/kanal yang lebih kecil.")
        zip_path = _zip_files(files, os.path.join(tmpdir, 'hasil.zip'))
        return 200, {'x-toolsku-message': quote(
            f'{len(files)} item berhasil diunduh jadi ZIP (batas {limits["max_items"]} item di Vercel, '
            'item yang gagal/terlalu panjang dilewati).')}, \
            ('file', zip_path, tmpdir, 'playlist-toolsku.zip' if tool == 'playlist' else 'channel-toolsku.zip')
    except BaseException:
        if tmpdir:
            shutil.rmtree(tmpdir, ignore_errors=True)
        raise
    finally:
        _sema.release()


class handler(BaseHTTPRequestHandler):
    def _send_json(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        try:
            if not (self.headers.get('content-type') or '').startswith('application/json'):
                raise ApiError(415, 'Gunakan Content-Type application/json.')
            length = int(self.headers.get('content-length') or 0)
            if length <= 0 or length > 16 * 1024:
                raise ApiError(413, 'Request terlalu besar.')
            try:
                body = json.loads(self.rfile.read(length).decode('utf-8'))
            except (ValueError, UnicodeDecodeError):
                raise ApiError(400, 'Format JSON tidak valid.')
            forwarded = (self.headers.get('x-forwarded-for') or '').split(',')[0].strip()
            status, headers, payload = process(body, forwarded or self.client_address[0])
            if isinstance(payload, dict):
                self._send_json(status, payload)
                return
            _kind, path, tmpdir, file_name = payload
            try:
                size = os.path.getsize(path)
                self.send_response(status)
                self.send_header('Content-Type', 'application/octet-stream')
                self.send_header('Content-Length', str(size))
                self.send_header('Content-Disposition',
                                 "attachment; filename*=UTF-8''" + quote(file_name))
                self.send_header('Cache-Control', 'no-store')
                self.send_header('X-Content-Type-Options', 'nosniff')
                for key, value in headers.items():
                    self.send_header(key, value)
                self.end_headers()
                with open(path, 'rb') as fh:
                    shutil.copyfileobj(fh, self.wfile, 1024 * 1024)
            finally:
                shutil.rmtree(tmpdir, ignore_errors=True)
        except ApiError as error:
            self._send_json(error.status, {'error': error.message})
        except (BrokenPipeError, ConnectionResetError):
            pass  # pengguna membatalkan unduhan
        except Exception:
            self._send_json(500, {'error': 'Terjadi kesalahan pada server.'})

    def do_GET(self):
        self._send_json(405, {'error': 'Method tidak diizinkan.'})

    def log_message(self, *_args):
        pass
