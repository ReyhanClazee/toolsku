const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const ROOT = __dirname;
const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const requestsByAddress = new Map();
const allowedCategories = new Set(['Saran Fitur', 'Lapor Bug', 'Lainnya']);

function parseEnvFile(contents) {
    const values = {};

    for (const [index, rawLine] of contents.split(/\r?\n/).entries()) {
        const line = rawLine.replace(/^\uFEFF/, '').trim();
        if (!line || line.startsWith('#') || !line.includes('=')) continue;

        const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
        if (!match) {
            throw new Error(`Invalid TELEGRAM.env syntax on line ${index + 1}`);
        }

        let value = match[2].trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        } else {
            value = value.replace(/\s+#.*$/, '').trim();
        }
        values[match[1]] = value;
    }

    return values;
}

function readEnvFile() {
    try {
        return parseEnvFile(fs.readFileSync(path.join(ROOT, 'TELEGRAM.env'), 'utf8'));
    } catch (error) {
        if (error.code === 'ENOENT') return {};
        throw error;
    }
}

const envFile = readEnvFile();
const botToken = (process.env.TELEGRAM_BOT_TOKEN || envFile.TELEGRAM_BOT_TOKEN || '').trim();
const chatId = (process.env.TELEGRAM_CHAT_ID || envFile.TELEGRAM_CHAT_ID || '').trim();

function sendJson(response, statusCode, body) {
    response.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
    });
    response.end(JSON.stringify(body));
}

function createRequestError(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function readJsonBody(request) {
    return new Promise((resolve, reject) => {
        let size = 0;
        let tooLarge = false;
        const chunks = [];

        request.on('data', (chunk) => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
                tooLarge = true;
                chunks.length = 0;
            } else if (!tooLarge) {
                chunks.push(chunk);
            }
        });

        request.on('end', () => {
            if (tooLarge) {
                reject(createRequestError(413, 'Request terlalu besar.'));
                return;
            }

            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
            } catch {
                reject(createRequestError(400, 'Format JSON tidak valid.'));
            }
        });

        request.on('error', () => reject(createRequestError(400, 'Request tidak dapat dibaca.')));
    });
}

function escapeMarkdown(value) {
    return value.replace(/([_*`\[\]\\])/g, '\\$1');
}

function formatTelegramMessage(category, sender, message) {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23'
        }).formatToParts(new Date())
            .filter((part) => part.type !== 'literal')
            .map((part) => [part.type, part.value])
    );
    const formattedTime = `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}.${parts.minute} WIB`;
    const escapedMessage = message.replace(/\\/g, '\\\\').replace(/`/g, '\\`');

    let header;
    let contentTitle;
    let content;
    if (category === 'Lapor Bug') {
        header = '🚨 *Woyyy Ada Yang Lapor Bug nih!*';
        contentTitle = 'Detail Bug';
        content = `\`\`\`\n${escapedMessage}\n\`\`\``;
    } else if (category === 'Saran Fitur') {
        header = '💡 *Hey Ada Yang Ngasih Saran Dan Ide Nih!*';
        contentTitle = 'Isi Saran';
        content = `\`${escapedMessage}\``;
    } else {
        header = '💬 *Ada Pesan Baru Masuk di Toolsku!*';
        contentTitle = 'Pesan';
        content = escapeMarkdown(message);
    }

    return [
        header,
        '──────────────',
        `👤 *Pengirim:* ${escapeMarkdown(sender)}`,
        `🕒 *Waktu:* ${formattedTime}`,
        `📝 *${contentTitle}:*`,
        content
    ].join('\n');
}

function clientIp(request) {
    // Di Vercel socket adalah proxy; IP asli di x-forwarded-for.
    // Lokal header itu tidak dipercaya (bisa dipalsukan).
    if (process.env.VERCEL) {
        const forwarded = String(request.headers['x-forwarded-for'] || '').split(',')[0].trim();
        if (forwarded) return forwarded;
    }
    return request.socket?.remoteAddress || 'unknown';
}

function isRateLimited(address) {
    const now = Date.now();
    const recentRequests = (requestsByAddress.get(address) || [])
        .filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);
    if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
        requestsByAddress.set(address, recentRequests);
        return true;
    }

    recentRequests.push(now);
    requestsByAddress.set(address, recentRequests);
    if (requestsByAddress.size > 1000) {
        for (const [storedAddress, timestamp] of requestsByAddress) {
            if (!timestamp.some((entry) => now - entry < RATE_LIMIT_WINDOW_MS)) {
                requestsByAddress.delete(storedAddress);
            }
        }
        while (requestsByAddress.size > 1000) {
            requestsByAddress.delete(requestsByAddress.keys().next().value);
        }
    }
    return false;
}

function resolveStaticFile(pathname) {
    const normalizedPath = pathname === '/' ? '/index.html' : pathname;
    if (normalizedPath !== '/index.html' && !/^\/(?:css|js|assets)\//.test(normalizedPath)) return null;

    const filePath = path.resolve(ROOT, `.${normalizedPath}`);
    const relativePath = path.relative(ROOT, filePath);
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) return null;
    if (
        relativePath !== 'index.html' &&
        !relativePath.startsWith(`css${path.sep}`) &&
        !relativePath.startsWith(`js${path.sep}`) &&
        !relativePath.startsWith(`assets${path.sep}`)
    ) return null;
    return filePath;
}

function contentTypeFor(filePath) {
    const extension = path.extname(filePath).toLowerCase();
    return {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.svg': 'image/svg+xml',
        '.jfif': 'image/jpeg',
        '.wasm': 'application/wasm',
        '.ttf': 'font/ttf',
        '.txt': 'text/plain; charset=utf-8',
        '.md': 'text/markdown; charset=utf-8'
    }[extension] || 'application/octet-stream';
}

async function handleFeedback(request, response) {
    if (!request.headers['content-type']?.startsWith('application/json')) {
        throw createRequestError(415, 'Gunakan Content-Type application/json.');
    }

    const body = await readJsonBody(request);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw createRequestError(400, 'Data feedback tidak valid.');
    }

    const { category, sender, message } = body;
    if (!allowedCategories.has(category)) {
        throw createRequestError(400, 'Kategori feedback tidak valid.');
    }
    if (typeof message !== 'string' || !message.trim() || message.length > 3500) {
        throw createRequestError(400, 'Isi pesan wajib diisi dan maksimal 3500 karakter.');
    }
    if (sender !== undefined && (typeof sender !== 'string' || sender.length > 100)) {
        throw createRequestError(400, 'Nama pengirim maksimal 100 karakter.');
    }
    if (!botToken || !chatId) {
        throw createRequestError(503, 'Konfigurasi Telegram belum tersedia di server.');
    }
    if (isRateLimited(clientIp(request))) {
        throw createRequestError(429, 'Tunggu sebentar sebelum mengirim feedback lagi.');
    }

    const senderName = typeof sender === 'string' && sender.trim() ? sender.trim() : 'Anonim';
    let telegramResponse;
    try {
        telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: formatTelegramMessage(category, senderName, message.trim()),
                parse_mode: 'Markdown'
            }),
            signal: AbortSignal.timeout(10000)
        });
    } catch {
        throw createRequestError(502, 'Tidak dapat terhubung ke Telegram.');
    }

    let telegramResult;
    try {
        telegramResult = await telegramResponse.json();
    } catch {
        throw createRequestError(502, 'Telegram mengembalikan respons yang tidak valid.');
    }
    if (!telegramResponse.ok || !telegramResult.ok) {
        console.error(`Telegram API request failed with HTTP ${telegramResponse.status}.`);
        const errorCode = Number.isInteger(telegramResult.error_code)
            ? telegramResult.error_code
            : telegramResponse.status;
        throw createRequestError(502, `Telegram menolak pesan (kode ${errorCode}).`);
    }

    sendJson(response, 200, { ok: true });
}


// ---------- Kelompok 23: proxy tool Online ----------
// Hanya untuk tool yang tidak bisa dari browser (CORS/TLS). Tanpa secret,
// tanpa menyimpan URL/data pengguna. Semua target divalidasi anti-SSRF:
// skema http/https, port 80/443, tanpa kredensial, host bukan
// localhost/internal, dan semua IP hasil resolusi (Cloudflare DoH, fallback
// DNS sistem) harus IP publik. Redirect dicek ulang satu per satu.
// shortcut: ada celah TOCTOU kecil antara cek IP dan fetch (DNS rebinding
// sangat cepat); naikkan ke koneksi IP terpin bila nanti diekspos publik
// skala besar.
const dns = require('node:dns');
const net = require('node:net');
const tls = require('node:tls');

const onlineRequestsByAddress = new Map();
let onlineInFlight = 0;

function isPublicIp(ip) {
    if (net.isIPv4(ip)) {
        const [a, b, c] = ip.split('.').map(Number);
        if (a === 0 || a === 10 || a === 127) return false;
        if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
        if (a === 169 && b === 254) return false; // link-local/metadata
        if (a === 172 && b >= 16 && b <= 31) return false;
        if (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)) || (b === 88 && c === 99))) return false;
        if (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) return false;
        if (a === 203 && b === 0 && c === 113) return false;
        if (a >= 224) return false; // multicast/reserved/broadcast
        return true;
    }
    if (net.isIPv6(ip)) {
        const lower = ip.toLowerCase();
        const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
        if (mapped) return isPublicIp(mapped[1]);
        if (lower === '::' || lower === '::1') return false;
        // Hanya global unicast 2000::/3, kecuali dokumentasi 2001:db8::/32.
        if (!/^[23][0-9a-f]{3}:/.test(lower)) return false;
        if (lower.startsWith('2001:db8:') || lower.startsWith('2001:0db8:')) return false;
        return true;
    }
    return false;
}

async function resolveHostIps(hostname) {
    // Cloudflare DoH memberi IP asli walau resolver lokal disaring;
    // fallback DNS sistem bila DoH tidak terjangkau.
    try {
        const ips = [];
        for (const type of ['A', 'AAAA']) {
            const res = await fetch(
                `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(hostname)}&type=${type}`,
                { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(6000) }
            );
            if (!res.ok) throw new Error('doh');
            const data = await res.json();
            if (data.Status === 3) throw createRequestError(400, 'Domain tidak ditemukan (NXDOMAIN). Periksa lagi ejaannya.');
            for (const ans of data.Answer || []) {
                if ((ans.type === 1 || ans.type === 28) && net.isIP(ans.data)) ips.push(ans.data);
            }
        }
        if (ips.length) return ips;
    } catch (error) {
        if (error.statusCode) throw error;
    }
    try {
        const records = await dns.promises.lookup(hostname, { all: true });
        return records.map(r => r.address);
    } catch {
        throw createRequestError(400, 'Domain tidak bisa diresolusi. Periksa lagi alamatnya.');
    }
}

async function validatePublicUrl(raw) {
    let url;
    try {
        url = new URL(String(raw || '').trim());
    } catch {
        throw createRequestError(400, 'URL tidak valid. Contoh yang benar: https://example.com/halaman');
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw createRequestError(400, 'Hanya URL http:// atau https:// yang didukung.');
    }
    if (url.username || url.password) {
        throw createRequestError(400, 'URL dengan username/password di dalamnya ditolak demi keamanan.');
    }
    const port = url.port ? Number(url.port) : (url.protocol === 'https:' ? 443 : 80);
    if (port !== 80 && port !== 443) {
        throw createRequestError(400, 'Hanya port standar 80 (http) dan 443 (https) yang didukung.');
    }
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    if (!host || host === 'localhost' || host.endsWith('.localhost') ||
        host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.home.arpa')) {
        throw createRequestError(400, 'Alamat lokal/internal ditolak demi keamanan (anti-SSRF).');
    }
    if (net.isIP(host)) {
        if (!isPublicIp(host)) {
            throw createRequestError(400, 'IP privat/reserved ditolak demi keamanan (anti-SSRF).');
        }
        return url;
    }
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(host)) {
        throw createRequestError(400, 'Nama domain tidak valid. Contoh yang benar: example.com');
    }
    const ips = await resolveHostIps(host);
    if (!ips.length) {
        throw createRequestError(400, 'Domain tidak punya alamat IP (A/AAAA). Periksa lagi alamatnya.');
    }
    if (!ips.every(isPublicIp)) {
        throw createRequestError(400, 'Domain mengarah ke IP privat/reserved, ditolak demi keamanan (anti-SSRF).');
    }
    return url;
}

async function readBodyCapped(response, maxBytes) {
    if (!response.body || maxBytes <= 0) {
        try { await response.body?.cancel(); } catch { /* abaikan */ }
        return { body: Buffer.alloc(0), truncated: false };
    }
    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    let truncated = false;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > maxBytes) {
            truncated = true;
            const keep = value.length - (size - maxBytes);
            if (keep > 0) chunks.push(Buffer.from(value.subarray(0, keep)));
            try { await reader.cancel(); } catch { /* abaikan */ }
            break;
        }
        chunks.push(Buffer.from(value));
    }
    return { body: Buffer.concat(chunks), truncated };
}

// Fetch target publik dengan redirect manual (dicek ulang anti-SSRF),
// timeout, dan batas ukuran body. Mengembalikan rantai redirect + respons akhir.
async function fetchPublic(rawUrl, { maxBytes = 0, timeoutMs = 10000 } = {}) {
    let url = await validatePublicUrl(rawUrl);
    const chain = [];
    const started = Date.now();
    for (let hop = 0; hop <= 5; hop++) {
        let response;
        try {
            response = await fetch(url, {
                redirect: 'manual',
                headers: {
                    'user-agent': 'Toolsku-OnlineChecker/1.0 (+tool pemeriksa URL publik)',
                    accept: '*/*'
                },
                signal: AbortSignal.timeout(timeoutMs)
            });
        } catch (error) {
            if (error.name === 'TimeoutError' || error.name === 'AbortError') {
                throw createRequestError(504, `Server tujuan tidak merespons dalam ${Math.round(timeoutMs / 1000)} detik. Coba lagi nanti.`);
            }
            throw createRequestError(502, 'Tidak dapat terhubung ke server tujuan. Situs mungkin mati atau menolak koneksi.');
        }
        const headers = [];
        response.headers.forEach((value, name) => {
            // Nilai cookie sesi tidak ditampilkan, cukup namanya.
            if (name === 'set-cookie') value = value.split('=')[0] + '=…(disembunyikan)';
            headers.push([name, value.slice(0, 500)]);
        });
        chain.push({ url: url.href, status: response.status, headers });
        const location = response.headers.get('location');
        if ([301, 302, 303, 307, 308].includes(response.status) && location) {
            try { await response.body?.cancel(); } catch { /* abaikan */ }
            if (hop === 5) throw createRequestError(502, 'Terlalu banyak redirect (lebih dari 5). Pemeriksaan dihentikan.');
            url = await validatePublicUrl(new URL(location, url).href);
            continue;
        }
        const { body, truncated } = await readBodyCapped(response, maxBytes);
        return {
            chain,
            finalUrl: url.href,
            status: response.status,
            headers,
            contentType: response.headers.get('content-type') || '',
            body,
            truncated,
            elapsedMs: Date.now() - started
        };
    }
    throw createRequestError(502, 'Terlalu banyak redirect. Pemeriksaan dihentikan.');
}

function securityHeaderSummary(headers) {
    const get = name => {
        const found = headers.find(([n]) => n === name);
        return found ? found[1] : '';
    };
    const csp = get('content-security-policy');
    return [
        ['Strict-Transport-Security (HSTS)', !!get('strict-transport-security')],
        ['Content-Security-Policy', !!csp],
        ['X-Content-Type-Options: nosniff', get('x-content-type-options').toLowerCase().includes('nosniff')],
        ['Perlindungan frame (X-Frame-Options / frame-ancestors)',
            !!get('x-frame-options') || csp.toLowerCase().includes('frame-ancestors')],
        ['Referrer-Policy', !!get('referrer-policy')],
        ['Permissions-Policy', !!get('permissions-policy')]
    ].map(([name, present]) => ({ name, present }));
}

function tlsCheckRaw(host, port, servername) {
    return new Promise((resolve, reject) => {
        const socket = tls.connect({
            host, port, servername,
            timeout: 8000,
            rejectUnauthorized: false // sertifikat tetap dibaca walau tidak valid
        }, () => {
            const cert = socket.getPeerCertificate(true);
            const result = {
                authorized: socket.authorized,
                authorizationError: socket.authorizationError ? String(socket.authorizationError) : '',
                protocol: socket.getProtocol() || '',
                cipher: socket.getCipher() ? socket.getCipher().name : '',
                subject: cert.subject || {},
                issuer: cert.issuer || {},
                validFrom: cert.valid_from || '',
                validTo: cert.valid_to || '',
                serialNumber: cert.serialNumber || '',
                fingerprint256: cert.fingerprint256 || '',
                subjectAltName: cert.subjectaltname || ''
            };
            socket.end();
            resolve(result);
        });
        socket.on('timeout', () => { socket.destroy(); reject(new Error('timeout')); });
        socket.on('error', reject);
    });
}

async function sslInfo(rawUrl) {
    const url = await validatePublicUrl(rawUrl);
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    try {
        const direct = await tlsCheckRaw(host, 443, net.isIP(host) ? undefined : host);
        return { host, source: 'handshake TLS langsung dari server Toolsku', ...direct };
    } catch {
        // Fallback jujur: data Certificate Transparency publik (CertSpotter),
        // bukan handshake langsung. Dipakai bila koneksi TLS langsung gagal.
        if (net.isIP(host)) {
            throw createRequestError(502, 'Koneksi TLS langsung ke IP itu gagal dan data CT tidak tersedia untuk IP.');
        }
        let issuances;
        try {
            const res = await fetch(
                `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(host)}&include_subdomains=false&expand=dns_names&expand=issuer`,
                { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(10000) }
            );
            if (!res.ok) throw new Error('certspotter');
            issuances = await res.json();
        } catch {
            throw createRequestError(502, 'Koneksi TLS langsung gagal dan data sertifikat publik (CertSpotter) tidak terjangkau. Coba lagi nanti.');
        }
        const now = Date.now();
        const match = (Array.isArray(issuances) ? issuances : [])
            .filter(cert => !cert.revoked && Date.parse(cert.not_after) > now &&
                (cert.dns_names || []).some(name =>
                    name === host || (name.startsWith('*.') && host.endsWith(name.slice(1)) &&
                        host.split('.').length === name.split('.').length)))
            .sort((a, b) => Date.parse(b.not_before) - Date.parse(a.not_before))[0];
        if (!match) {
            throw createRequestError(404, 'Tidak ditemukan sertifikat aktif untuk domain ini di data Certificate Transparency. Situs mungkin tidak memakai HTTPS.');
        }
        return {
            host,
            source: 'data Certificate Transparency publik (CertSpotter) — handshake TLS langsung dari server ini gagal, jadi ini sertifikat terbit terbaru yang cocok, bukan bukti sertifikat yang sedang disajikan',
            authorized: null,
            authorizationError: '',
            protocol: '',
            cipher: '',
            subject: { CN: host },
            issuer: { O: match.issuer?.friendly_name || '', CN: match.issuer?.name || '' },
            validFrom: match.not_before,
            validTo: match.not_after,
            serialNumber: '',
            fingerprint256: match.cert_sha256 || '',
            subjectAltName: (match.dns_names || []).map(name => 'DNS:' + name).join(', ')
        };
    }
}

async function faviconInfo(rawUrl) {
    const page = await fetchPublic(rawUrl, { maxBytes: 256 * 1024 });
    const html = page.contentType.includes('html') || page.body.length
        ? page.body.toString('utf8') : '';
    const candidates = [];
    const linkTags = html.match(/<link\b[^>]*>/gi) || [];
    for (const tag of linkTags) {
        const rel = (tag.match(/rel\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
        if (!/(^|\s)(icon|apple-touch-icon|apple-touch-icon-precomposed|mask-icon|shortcut icon)(\s|$)/i.test(rel)) continue;
        const href = (tag.match(/href\s*=\s*["']([^"']+)["']/i) || [])[1];
        if (!href || href.startsWith('data:')) continue;
        const sizes = (tag.match(/sizes\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
        try {
            candidates.push({ url: new URL(href, page.finalUrl).href, rel: rel.trim(), sizes });
        } catch { /* href rusak, lewati */ }
    }
    const origin = new URL(page.finalUrl).origin;
    candidates.push({ url: origin + '/favicon.ico', rel: 'favicon.ico bawaan', sizes: '' });
    candidates.push({ url: origin + '/apple-touch-icon.png', rel: 'apple-touch-icon bawaan', sizes: '' });

    const seen = new Set();
    const results = [];
    for (const candidate of candidates) {
        if (seen.has(candidate.url) || results.length >= 8) continue;
        seen.add(candidate.url);
        try {
            const res = await fetchPublic(candidate.url, { maxBytes: 512 * 1024 });
            const isImage = res.contentType.startsWith('image/') ||
                /\.(ico|png|svg|jpe?g|gif|webp)(\?|$)/i.test(res.finalUrl);
            const ok = res.status >= 200 && res.status < 300 && isImage && res.body.length > 0;
            results.push({
                ...candidate,
                finalUrl: res.finalUrl,
                status: res.status,
                contentType: res.contentType,
                bytes: res.body.length,
                ok,
                preview: ok && res.body.length <= 256 * 1024
                    ? `data:${res.contentType.split(';')[0] || 'image/png'};base64,${res.body.toString('base64')}`
                    : ''
            });
        } catch (error) {
            results.push({ ...candidate, status: 0, contentType: '', bytes: 0, ok: false, preview: '', error: error.message });
        }
    }
    return { pageUrl: page.finalUrl, pageStatus: page.status, icons: results };
}

const SUSPICIOUS_WORDS = ['login', 'verify', 'verification', 'secure', 'account', 'update',
    'confirm', 'password', 'wallet', 'claim', 'free', 'bonus', 'prize', 'urgent', 'suspended'];
const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd',
    'buff.ly', 'rebrand.ly', 'cutt.ly', 's.id', 'shorturl.at', 'rb.gy']);

function urlHeuristics(url) {
    const findings = [];
    const host = url.hostname.toLowerCase();
    const add = (level, text) => findings.push({ level, text });
    if (url.protocol !== 'https:') add('peringatan', 'URL memakai http:// tanpa enkripsi — data yang dikirim ke situs ini bisa dibaca di tengah jalan.');
    else add('baik', 'URL memakai https:// (terenkripsi).');
    if (net.isIP(host)) add('peringatan', 'Host berupa alamat IP langsung, bukan nama domain — pola yang sering dipakai situs phishing.');
    if (host.startsWith('xn--') || host.includes('.xn--')) add('peringatan', 'Domain memakai punycode (xn--) yang bisa meniru tampilan domain terkenal. Periksa hurufnya baik-baik.');
    if (SHORTENERS.has(host)) add('info', 'Ini link pemendek URL — tujuan akhirnya diperiksa lewat rantai redirect di bawah.');
    const labels = host.split('.');
    if (labels.length >= 5) add('peringatan', `Subdomain sangat dalam (${labels.length} tingkat) — kadang dipakai menyembunyikan domain asli. Domain utamanya: ${labels.slice(-2).join('.')}.`);
    if ((host.match(/-/g) || []).length >= 3) add('info', 'Domain mengandung banyak tanda hubung — tidak selalu berbahaya, tapi layak dicurigai bila meniru merek terkenal.');
    if (/\d{4,}/.test(host)) add('info', 'Domain mengandung rangkaian angka panjang.');
    const text = (host + url.pathname).toLowerCase();
    const hits = SUSPICIOUS_WORDS.filter(word => text.includes(word));
    if (hits.length >= 2) add('peringatan', `URL mengandung kata pemicu kepanikan/kredensial: ${hits.join(', ')}.`);
    if (url.href.length > 200) add('info', `URL sangat panjang (${url.href.length} karakter).`);
    if (url.port) add('info', `URL memakai port eksplisit ${url.port}.`);
    return findings;
}

async function rdapAge(host) {
    if (net.isIP(host)) return null;
    const labels = host.split('.');
    const registrable = labels.slice(-2).join('.');
    try {
        let url = `https://rdap.org/domain/${encodeURIComponent(registrable)}`;
        for (let hop = 0; hop <= 3; hop++) {
            const res = await fetch(url, {
                redirect: 'manual',
                headers: { accept: 'application/rdap+json, application/json', 'user-agent': 'Toolsku-OnlineChecker/1.0' },
                signal: AbortSignal.timeout(8000)
            });
            const location = res.headers.get('location');
            if ([301, 302, 303, 307, 308].includes(res.status) && location) {
                const next = new URL(location, url);
                if (next.protocol !== 'https:') return null;
                await validatePublicUrl(next.href);
                url = next.href;
                continue;
            }
            if (!res.ok) return null;
            const data = await res.json();
            const registered = (data.events || []).find(e => e.eventAction === 'registration');
            const expires = (data.events || []).find(e => e.eventAction === 'expiration');
            if (!registered) return null;
            return {
                domain: registrable,
                registeredAt: registered.eventDate,
                expiresAt: expires ? expires.eventDate : '',
                ageDays: Math.floor((Date.now() - Date.parse(registered.eventDate)) / 86400000)
            };
        }
    } catch { /* RDAP tidak tersedia untuk TLD ini */ }
    return null;
}

async function safetyInfo(rawUrl) {
    const url = await validatePublicUrl(rawUrl);
    const findings = urlHeuristics(url);
    let page = null;
    let pageError = '';
    try {
        page = await fetchPublic(url.href, { maxBytes: 0 });
    } catch (error) {
        pageError = error.message;
    }
    let ssl = null;
    if (url.protocol === 'https:') {
        try { ssl = await sslInfo(url.href); } catch { ssl = null; }
    }
    const rdap = await rdapAge(url.hostname.toLowerCase());
    if (rdap) {
        if (rdap.ageDays < 30) findings.push({ level: 'peringatan', text: `Domain baru terdaftar ${rdap.ageDays} hari lalu (${rdap.registeredAt.slice(0, 10)}) — domain sangat baru lebih sering dipakai phishing.` });
        else if (rdap.ageDays < 180) findings.push({ level: 'info', text: `Domain terdaftar ${rdap.ageDays} hari lalu (${rdap.registeredAt.slice(0, 10)}).` });
        else findings.push({ level: 'baik', text: `Domain sudah terdaftar sejak ${rdap.registeredAt.slice(0, 10)} (±${Math.floor(rdap.ageDays / 365)} tahun).` });
    } else {
        findings.push({ level: 'info', text: 'Umur domain tidak bisa dipastikan dari RDAP publik (TLD ini mungkin tidak menyediakan RDAP).' });
    }
    if (page && page.chain.length > 1) {
        const finalHost = new URL(page.finalUrl).hostname;
        if (finalHost !== url.hostname) {
            findings.push({ level: 'info', text: `URL mengarah (redirect) ke domain lain: ${finalHost}. Pastikan itu memang tujuan yang kamu harapkan.` });
        }
    }
    if (ssl) {
        const daysLeft = Math.floor((Date.parse(ssl.validTo) - Date.now()) / 86400000);
        if (daysLeft < 0) findings.push({ level: 'peringatan', text: 'Sertifikat HTTPS sudah kedaluwarsa.' });
        else findings.push({ level: 'baik', text: `Sertifikat HTTPS berlaku sampai ${String(ssl.validTo).slice(0, 10)} (${daysLeft} hari lagi), diterbitkan ${ssl.issuer.O || ssl.issuer.CN || 'CA tidak dikenal'}.` });
        if (ssl.authorized === false) findings.push({ level: 'peringatan', text: `Sertifikat tidak terverifikasi penuh (${ssl.authorizationError || 'rantai kepercayaan bermasalah'}).` });
    } else if (url.protocol === 'https:') {
        findings.push({ level: 'info', text: 'Sertifikat HTTPS tidak bisa diperiksa saat ini.' });
    }
    const warnings = findings.filter(f => f.level === 'peringatan').length;
    return {
        url: url.href,
        finalUrl: page ? page.finalUrl : '',
        status: page ? page.status : 0,
        chain: page ? page.chain.map(hop => ({ url: hop.url, status: hop.status })) : [],
        pageError,
        findings,
        rdap,
        sslSource: ssl ? ssl.source : '',
        verdict: warnings >= 2
            ? 'Berisiko: ditemukan beberapa tanda bahaya. Jangan masukkan password/data penting di situs ini sebelum yakin.'
            : warnings === 1
                ? 'Hati-hati: ditemukan satu tanda yang layak dicurigai. Periksa lagi sebelum memasukkan data penting.'
                : 'Tidak ditemukan tanda bahaya dari pemeriksaan terbatas ini. Ini BUKAN jaminan situs aman — tetap waspada, terutama bila diminta password/OTP/transfer.'
    };
}

function isOnlineRateLimited(address) {
    const now = Date.now();
    const recent = (onlineRequestsByAddress.get(address) || [])
        .filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW_MS);
    if (recent.length >= 30) {
        onlineRequestsByAddress.set(address, recent);
        return true;
    }
    recent.push(now);
    onlineRequestsByAddress.set(address, recent);
    if (onlineRequestsByAddress.size > 1000) {
        onlineRequestsByAddress.delete(onlineRequestsByAddress.keys().next().value);
    }
    return false;
}

async function handleOnline(request, response) {
    if (!request.headers['content-type']?.startsWith('application/json')) {
        throw createRequestError(415, 'Gunakan Content-Type application/json.');
    }
    const body = await readJsonBody(request);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw createRequestError(400, 'Data permintaan tidak valid.');
    }
    const { tool, url, consent } = body;
    if (!['headers', 'favicon', 'ssl', 'safety'].includes(tool)) {
        throw createRequestError(400, 'Tool online tidak dikenal.');
    }
    if (consent !== true) {
        throw createRequestError(400, 'Persetujuan pengguna wajib sebelum URL dikirim untuk diperiksa.');
    }
    if (typeof url !== 'string' || !url.trim() || url.length > 2000) {
        throw createRequestError(400, 'URL wajib diisi dan maksimal 2000 karakter.');
    }
    if (isOnlineRateLimited(clientIp(request))) {
        throw createRequestError(429, 'Terlalu banyak pemeriksaan. Tunggu sebentar lalu coba lagi.');
    }
    if (onlineInFlight >= 4) {
        throw createRequestError(429, 'Server sedang sibuk memeriksa URL lain. Coba lagi sebentar.');
    }
    onlineInFlight++;
    try {
        let result;
        if (tool === 'headers') {
            const page = await fetchPublic(url, { maxBytes: 0 });
            result = {
                finalUrl: page.finalUrl,
                status: page.status,
                elapsedMs: page.elapsedMs,
                chain: page.chain,
                securityHeaders: securityHeaderSummary(page.headers)
            };
        } else if (tool === 'favicon') {
            result = await faviconInfo(url);
        } else if (tool === 'ssl') {
            result = await sslInfo(url);
        } else {
            result = await safetyInfo(url);
        }
        sendJson(response, 200, { ok: true, result });
    } finally {
        onlineInFlight--;
    }
}


// ---------- Kelompok 24: kategori Unggulan (yt-dlp) ----------
// 6 tool Online berbasis yt-dlp + ffmpeg yang TERPASANG DI SERVER
// (bukan di ZIP/frontend, tanpa secret/API key). URL awal divalidasi
// anti-SSRF yang sama dengan proxy Kelompok 23; yt-dlp lalu mengikuti
// URL media dari situs sumber itu sendiri (CDN-nya), itu sifat
// extractor dan tidak bisa divalidasi ulang per hop di sini.
// Tanpa login/cookie pengguna, tanpa bypass DRM/privat/berbayar:
// konten yang butuh itu gagal dengan pesan jelas dari yt-dlp.
// Batas ketat: antrean maks 2 job jalan + 4 menunggu, rate limit
// 10 job/jam/IP, durasi/ukuran/item dibatasi per tool, timeout keras,
// file sementara di tmp dihapus setelah diunduh atau 30 menit.
// shortcut: antrean in-memory satu mesin; naikkan ke worker/Redis
// bila nanti skala publik besar (lihat audit Unggulan).
const { spawn, execFile } = require('node:child_process');
const crypto = require('node:crypto');
const os = require('node:os');

const YTDLP_BIN = process.env.YTDLP_PATH || 'yt-dlp';
const FFMPEG_BIN = process.env.FFMPEG_PATH || 'ffmpeg';
const UNGGULAN_LIMITS = {
    mp4: { maxDuration: 1800, maxBytes: 500 * 1024 * 1024, timeoutMs: 15 * 60 * 1000 },
    mp3: { maxDuration: 900, maxBytes: 100 * 1024 * 1024, timeoutMs: 10 * 60 * 1000 },
    playlist: { maxDuration: 900, maxItems: 20, maxBytes: 500 * 1024 * 1024, timeoutMs: 20 * 60 * 1000 },
    channel: { maxDuration: 900, maxItems: 20, maxBytes: 500 * 1024 * 1024, timeoutMs: 20 * 60 * 1000 },
    subtitle: { timeoutMs: 2 * 60 * 1000 },
    metadata: { timeoutMs: 2 * 60 * 1000 }
};
const unggulanJobs = new Map();
const unggulanQueue = [];
const unggulanRequestsByAddress = new Map();
let unggulanRunning = 0;
let ytdlpVersionCache = null;

function isUnggulanRateLimited(address) {
    const now = Date.now();
    const recent = (unggulanRequestsByAddress.get(address) || [])
        .filter(timestamp => now - timestamp < 60 * 60 * 1000);
    if (recent.length >= 10) {
        unggulanRequestsByAddress.set(address, recent);
        return true;
    }
    recent.push(now);
    unggulanRequestsByAddress.set(address, recent);
    if (unggulanRequestsByAddress.size > 1000) {
        unggulanRequestsByAddress.delete(unggulanRequestsByAddress.keys().next().value);
    }
    return false;
}

function checkBinary(bin, args) {
    return new Promise(resolve => {
        execFile(bin, args, { timeout: 10000 }, (error, stdout) => {
            resolve(error ? '' : String(stdout).split('\n')[0].trim());
        });
    });
}

async function requireYtdlp() {
    if (ytdlpVersionCache === null) {
        ytdlpVersionCache = await checkBinary(YTDLP_BIN, ['--version']);
    }
    if (!ytdlpVersionCache) {
        throw createRequestError(503,
            'yt-dlp tidak ditemukan di server Toolsku. Tool Unggulan ini butuh server dengan yt-dlp + ffmpeg terpasang (mis. VPS: pip install -U yt-dlp, lalu atur YTDLP_PATH bila perlu). Tool Local lain tetap bisa dipakai.');
    }
    return ytdlpVersionCache;
}

function safeFileName(title, ext) {
    const base = String(title || 'toolsku-unggulan')
        .replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ')
        .replace(/\s+/g, ' ').trim().slice(0, 80) || 'toolsku-unggulan';
    return base + '.' + ext;
}

function ytdlpErrorMessage(stderrTail) {
    const text = String(stderrTail || '');
    if (/sign in to confirm|not a bot|captcha/i.test(text)) {
        return 'Situs sumber menolak server ini (bot-check). Coba lagi nanti atau pakai URL dari situs lain; Toolsku tidak memakai cookie/login untuk melewatinya.';
    }
    if (/private video|members[- ]only|join this channel|login required|sign in/i.test(text)) {
        return 'Konten itu privat/berbayar/butuh login. Tool ini hanya untuk konten publik, tanpa login/cookie pengguna.';
    }
    if (/drm/i.test(text)) {
        return 'Konten itu dilindungi DRM dan tidak bisa diunduh. Tool ini tidak membypass DRM.';
    }
    if (/unsupported url|no suitable extractor/i.test(text)) {
        return 'URL itu tidak didukung yt-dlp. Periksa lagi URL-nya, atau coba halaman media/playlist/kanal publik dari situs yang didukung.';
    }
    if (/video unavailable|not available|removed|404|410/i.test(text)) {
        return 'Konten tidak tersedia di sumbernya (dihapus, dibatasi wilayah, atau URL salah).';
    }
    if (/age/i.test(text)) {
        return 'Konten dibatasi umur dan butuh login. Tool ini hanya untuk konten publik tanpa login.';
    }
    const line = text.split('\n').filter(l => /error/i.test(l)).pop() || '';
    const clean = line.replace(/https?:\/\/\S+/g, '(url)').slice(0, 220);
    return 'yt-dlp gagal memproses URL itu.' + (clean ? ' Pesan sumber: ' + clean : ' Coba lagi nanti atau pakai URL lain.');
}

// Spawn yt-dlp argv array tanpa shell; opsi selalu enum dari server.
function runYtdlp(job, args, { timeoutMs, maxStdout = 6 * 1024 * 1024 } = {}) {
    return new Promise((resolve, reject) => {
        const proc = spawn(YTDLP_BIN, args, { detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
        job.proc = proc;
        let stdout = '';
        let stderrTail = '';
        let settled = false;
        const timer = setTimeout(() => {
            try { process.kill(-proc.pid, 'SIGKILL'); } catch { /* sudah mati */ }
            if (!settled) {
                settled = true;
                reject(createRequestError(504,
                    `Proses melebihi batas ${Math.round(timeoutMs / 60000)} menit dan dihentikan. Coba konten yang lebih pendek/kecil.`));
            }
        }, timeoutMs);
        proc.stdout.on('data', chunk => {
            if (stdout.length < maxStdout) stdout += chunk.toString('utf8', 0, Math.min(chunk.length, maxStdout - stdout.length));
        });
        proc.stderr.on('data', chunk => {
            const text = chunk.toString('utf8');
            stderrTail = (stderrTail + text).slice(-8192);
            const progress = text.match(/\[download\]\s+([\d.]+)%/);
            if (progress && job.status === 'jalan') {
                job.message = `Mengunduh dari situs sumber… ${progress[1]}%`;
            }
        });
        proc.on('error', error => {
            clearTimeout(timer);
            if (settled) return;
            settled = true;
            if (error.code === 'ENOENT') {
                ytdlpVersionCache = '';
                reject(createRequestError(503,
                    'yt-dlp tidak ditemukan di server Toolsku. Tool Unggulan ini butuh server dengan yt-dlp + ffmpeg terpasang (mis. VPS: pip install -U yt-dlp).'));
            } else {
                reject(createRequestError(502, 'Gagal menjalankan yt-dlp di server. Coba lagi nanti.'));
            }
        });
        proc.on('close', code => {
            clearTimeout(timer);
            job.proc = null;
            if (settled) return;
            settled = true;
            if (job.status === 'batal') {
                reject(createRequestError(400, 'Proses dibatalkan pengguna.'));
            } else {
                resolve({ code, stdout, stderrTail });
            }
        });
    });
}

function ytdlpBaseArgs() {
    const args = ['--ignore-config', '--no-cache-dir', '--no-cookies',
        '--no-warnings', '--socket-timeout', '30', '--retries', '2', '--fragment-retries', '2'];
    if (FFMPEG_BIN.includes('/')) args.push('--ffmpeg-location', FFMPEG_BIN);
    return args;
}

async function ytdlpMetadata(job, url) {
    const { code, stdout, stderrTail } = await runYtdlp(job,
        [...ytdlpBaseArgs(), '--no-playlist', '-J', '--skip-download', url],
        { timeoutMs: UNGGULAN_LIMITS.metadata.timeoutMs });
    if (code !== 0) throw createRequestError(502, ytdlpErrorMessage(stderrTail));
    let data;
    try { data = JSON.parse(stdout); } catch {
        throw createRequestError(502, 'Metadata dari situs sumber tidak bisa dibaca. Coba URL lain.');
    }
    if (!data || typeof data !== 'object') {
        throw createRequestError(502, 'Metadata dari situs sumber kosong. Coba URL lain.');
    }
    return data;
}

function metadataSummary(data) {
    const heights = [...new Set((data.formats || [])
        .map(f => f.height).filter(h => Number.isFinite(h) && h > 0))].sort((a, b) => a - b);
    return {
        title: String(data.title || '').slice(0, 300),
        uploader: String(data.uploader || data.channel || '').slice(0, 200),
        extractor: String(data.extractor_key || data.extractor || ''),
        durationSeconds: Number.isFinite(data.duration) ? Math.round(data.duration) : null,
        uploadDate: data.upload_date || '',
        viewCount: Number.isFinite(data.view_count) ? data.view_count : null,
        likeCount: Number.isFinite(data.like_count) ? data.like_count : null,
        license: String(data.license || '').slice(0, 120),
        heights,
        subtitleLangs: Object.keys(data.subtitles || {}).slice(0, 60),
        autoCaptionLangs: Object.keys(data.automatic_captions || {}).slice(0, 60),
        description: String(data.description || '').slice(0, 2000)
    };
}

// ZIP store (tanpa kompresi; media sudah terkompresi) ditulis streaming.
const CRC_TABLE = (() => {
    const table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        table[n] = c;
    }
    return table;
})();
function crc32OfFile(filePath) {
    return new Promise((resolve, reject) => {
        let crc = -1;
        const stream = fs.createReadStream(filePath);
        stream.on('data', chunk => {
            for (let i = 0; i < chunk.length; i++) {
                crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ chunk[i]) & 0xff];
            }
        });
        stream.on('end', () => resolve((crc ^ -1) >>> 0));
        stream.on('error', reject);
    });
}
async function zipStoreToFile(files, zipPath) {
    const out = fs.createWriteStream(zipPath);
    const write = buffer => new Promise((resolve, reject) => {
        out.write(buffer, error => error ? reject(error) : resolve());
    });
    const central = [];
    let offset = 0;
    for (const file of files) {
        const stat = await fs.promises.stat(file.path);
        const crc = await crc32OfFile(file.path);
        const nameBuf = Buffer.from(file.name, 'utf8');
        const header = Buffer.alloc(30);
        header.writeUInt32LE(0x04034b50, 0);
        header.writeUInt16LE(20, 4);
        header.writeUInt16LE(0x0800, 6); // nama UTF-8
        header.writeUInt16LE(0, 8); // store
        header.writeUInt32LE(crc, 14);
        header.writeUInt32LE(stat.size, 18);
        header.writeUInt32LE(stat.size, 22);
        header.writeUInt16LE(nameBuf.length, 26);
        await write(header);
        await write(nameBuf);
        await new Promise((resolve, reject) => {
            const input = fs.createReadStream(file.path);
            input.on('error', reject);
            input.on('end', resolve);
            input.pipe(out, { end: false });
        });
        central.push({ nameBuf, crc, size: stat.size, offset });
        offset += 30 + nameBuf.length + stat.size;
    }
    const centralStart = offset;
    for (const entry of central) {
        const header = Buffer.alloc(46);
        header.writeUInt32LE(0x02014b50, 0);
        header.writeUInt16LE(20, 4);
        header.writeUInt16LE(20, 6);
        header.writeUInt16LE(0x0800, 8);
        header.writeUInt32LE(entry.crc, 16);
        header.writeUInt32LE(entry.size, 20);
        header.writeUInt32LE(entry.size, 24);
        header.writeUInt16LE(entry.nameBuf.length, 28);
        header.writeUInt32LE(entry.offset, 42);
        await write(header);
        await write(entry.nameBuf);
        offset += 46 + entry.nameBuf.length;
    }
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(central.length, 8);
    end.writeUInt16LE(central.length, 10);
    end.writeUInt32LE(offset - centralStart, 12);
    end.writeUInt32LE(centralStart, 16);
    await write(end);
    await new Promise(resolve => out.end(resolve));
}

async function listJobFiles(dir) {
    const names = await fs.promises.readdir(dir).catch(() => []);
    const files = [];
    for (const name of names) {
        if (name.endsWith('.part') || name.endsWith('.ytdl') || name === 'hasil.zip') continue;
        const filePath = path.join(dir, name);
        const stat = await fs.promises.stat(filePath).catch(() => null);
        if (stat && stat.isFile() && stat.size > 0) files.push({ name, path: filePath, size: stat.size });
    }
    return files.sort((a, b) => a.name.localeCompare(b.name));
}

async function finishJobFile(job, filePath, fileName, message) {
    const stat = await fs.promises.stat(filePath);
    job.file = filePath;
    job.fileName = fileName;
    job.size = stat.size;
    job.status = 'selesai';
    job.message = message;
    job.finishedAt = Date.now();
}

async function executeUnggulanJob(job) {
    const { tool, url, options } = job;
    const limits = UNGGULAN_LIMITS[tool];
    job.status = 'jalan';
    job.message = 'Menghubungi situs sumber lewat yt-dlp…';
    await requireYtdlp();
    if (tool === 'metadata') {
        const data = await ytdlpMetadata(job, url);
        job.result = metadataSummary(data);
        job.status = 'selesai';
        job.message = 'Metadata berhasil diambil dari situs sumber.';
        job.finishedAt = Date.now();
        return;
    }
    job.dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'toolsku-unggulan-'));
    const outTemplate = path.join(job.dir, '%(id)s.%(ext)s');
    if (tool === 'subtitle') {
        const langs = { id: 'id', en: 'en', 'id-en': 'id,en', all: 'all' }[options.lang] || 'id,en';
        const args = [...ytdlpBaseArgs(), '--no-playlist', '--skip-download',
            '--write-subs', '--sub-langs', langs, '--sub-format', 'srt/vtt/best',
            '--convert-subs', 'srt', '-o', outTemplate, url];
        if (options.auto) args.splice(args.indexOf('--write-subs'), 0, '--write-auto-subs');
        const { code, stderrTail } = await runYtdlp(job, args, { timeoutMs: limits.timeoutMs });
        const files = await listJobFiles(job.dir);
        if (!files.length) {
            throw createRequestError(404,
                'Subtitle tidak tersedia untuk bahasa yang dipilih di sumbernya' +
                (options.auto ? ' (termasuk caption otomatis).' : '. Coba aktifkan caption otomatis atau bahasa lain.') +
                (code !== 0 ? ' ' + ytdlpErrorMessage(stderrTail) : ''));
        }
        if (files.length === 1) {
            await finishJobFile(job, files[0].path, safeFileName(files[0].name.replace(/\.[^.]+$/, ''), 'srt'),
                `Subtitle berhasil diambil (${files[0].name}). File dihapus dari server setelah kamu unduh.`);
        } else {
            const zipPath = path.join(job.dir, 'hasil.zip');
            await zipStoreToFile(files.map(f => ({ name: safeFileName(f.name.replace(/\.[^.]+$/, ''), 'srt'), path: f.path })), zipPath);
            await finishJobFile(job, zipPath, 'subtitle.zip',
                `${files.length} file subtitle berhasil diambil jadi ZIP. File dihapus dari server setelah kamu unduh.`);
        }
        return;
    }
    if (tool === 'mp4' || tool === 'mp3') {
        const data = await ytdlpMetadata(job, url);
        const duration = Number(data.duration) || 0;
        if (duration > limits.maxDuration) {
            throw createRequestError(400,
                `Durasi konten ${Math.round(duration / 60)} menit melebihi batas tool ini (${limits.maxDuration / 60} menit). Pilih konten yang lebih pendek.`);
        }
        job.message = 'Mengunduh dari situs sumber…';
        const args = [...ytdlpBaseArgs(), '--no-playlist',
            '--max-filesize', String(limits.maxBytes),
            '--match-filter', `duration <= ${limits.maxDuration}`,
            '-o', outTemplate];
        if (tool === 'mp4') {
            const height = options.height; // 0 = kualitas terbaik
            args.push('-f', height > 0
                ? `bv*[height<=${height}]+ba/b[height<=${height}]/b`
                : 'bv*+ba/b',
                '--merge-output-format', 'mp4', '--remux-video', 'mp4');
        } else {
            args.push('-f', 'ba/b[height<=240][acodec!=none]/b[height<=480][acodec!=none]/ba/b', '-x', '--audio-format', 'mp3', '--audio-quality', `${options.bitrate}K`);
        }
        args.push(url);
        const { code, stderrTail } = await runYtdlp(job, args, { timeoutMs: limits.timeoutMs });
        const files = await listJobFiles(job.dir);
        if (code !== 0 || !files.length) {
            throw createRequestError(502, ytdlpErrorMessage(stderrTail) +
                (files.length ? '' : ' Tidak ada file hasil; ukuran/durasi mungkin melewati batas tool.'));
        }
        const file = files.sort((a, b) => b.size - a.size)[0];
        if (file.size > limits.maxBytes) {
            throw createRequestError(400, 'Hasil melebihi batas ukuran tool ini dan dihapus. Pilih resolusi/bitrate lebih kecil.');
        }
        const ext = path.extname(file.name).slice(1).toLowerCase() || (tool === 'mp4' ? 'mp4' : 'mp3');
        await finishJobFile(job, file.path, safeFileName(data.title, ext),
            `${tool === 'mp4' ? 'Video' : 'Audio'} "${String(data.title || '').slice(0, 120)}" berhasil diunduh dari situs sumber. File dihapus dari server setelah kamu unduh.`);
        return;
    }
    // playlist / channel: dibatasi item, durasi per item, total ukuran.
    const format = options.format === 'mp4' ? 'mp4' : 'mp3';
    const args = [...ytdlpBaseArgs(), '--yes-playlist',
        '--playlist-end', String(limits.maxItems),
        '--ignore-errors',
        '--max-filesize', String(limits.maxBytes),
        '--match-filter', `duration <= ${limits.maxDuration}`,
        '-o', path.join(job.dir, '%(playlist_index)02d-%(id)s.%(ext)s')];
    if (format === 'mp4') {
        args.push('-f', 'bv*[height<=480]+ba/b[height<=480]/b', '--merge-output-format', 'mp4', '--remux-video', 'mp4');
    } else {
        args.push('-f', 'ba/b[height<=240][acodec!=none]/b[height<=480][acodec!=none]/ba/b', '-x', '--audio-format', 'mp3', '--audio-quality', '192K');
    }
    args.push(url);
    job.message = `Mengunduh maksimal ${limits.maxItems} item dari situs sumber…`;
    const { stderrTail } = await runYtdlp(job, args, { timeoutMs: limits.timeoutMs });
    const files = await listJobFiles(job.dir);
    if (!files.length) {
        throw createRequestError(502,
            'Tidak ada item yang berhasil diunduh. URL mungkin bukan playlist/kanal publik, semua item melewati batas durasi ' +
            `${limits.maxDuration / 60} menit, atau situs menolak server ini. ` + ytdlpErrorMessage(stderrTail));
    }
    const total = files.reduce((sum, f) => sum + f.size, 0);
    if (total > limits.maxBytes) {
        throw createRequestError(400,
            `Total hasil ${Math.round(total / 1024 / 1024)} MB melebihi batas ${limits.maxBytes / 1024 / 1024} MB dan dihapus. Coba playlist/kanal yang lebih kecil.`);
    }
    const zipPath = path.join(job.dir, 'hasil.zip');
    await zipStoreToFile(files, zipPath);
    await finishJobFile(job, zipPath,
        tool === 'playlist' ? 'playlist-toolsku.zip' : 'channel-toolsku.zip',
        `${files.length} item berhasil diunduh jadi ZIP (batas ${limits.maxItems} item, item yang gagal/terlalu panjang dilewati). File dihapus dari server setelah kamu unduh.`);
}

function cleanupUnggulanJob(job) {
    unggulanJobs.delete(job.id);
    if (job.dir) fs.promises.rm(job.dir, { recursive: true, force: true }).catch(() => {});
}

function pumpUnggulanQueue() {
    while (unggulanRunning < 2 && unggulanQueue.length) {
        const job = unggulanQueue.shift();
        if (job.status === 'batal') continue;
        unggulanRunning++;
        executeUnggulanJob(job)
            .catch(error => {
                if (job.status !== 'batal') {
                    job.status = 'gagal';
                    job.message = error.statusCode ? error.message : 'Proses gagal di server. Coba lagi nanti.';
                    job.finishedAt = Date.now();
                }
                if (job.dir && !job.file) {
                    fs.promises.rm(job.dir, { recursive: true, force: true }).catch(() => {});
                    job.dir = '';
                }
            })
            .finally(() => {
                unggulanRunning--;
                pumpUnggulanQueue();
            });
    }
}

// Hapus job/file kedaluwarsa (30 menit setelah selesai/gagal).
setInterval(() => {
    const now = Date.now();
    for (const job of [...unggulanJobs.values()]) {
        const base = job.finishedAt || job.createdAt;
        if (now - base > 30 * 60 * 1000 && job.status !== 'jalan') cleanupUnggulanJob(job);
    }
}, 60 * 1000).unref();

async function handleUnggulanCreate(request, response) {
    if (!request.headers['content-type']?.startsWith('application/json')) {
        throw createRequestError(415, 'Gunakan Content-Type application/json.');
    }
    const body = await readJsonBody(request);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw createRequestError(400, 'Data permintaan tidak valid.');
    }
    const { tool, url, consent, rights } = body;
    if (!Object.prototype.hasOwnProperty.call(UNGGULAN_LIMITS, tool)) {
        throw createRequestError(400, 'Tool Unggulan tidak dikenal.');
    }
    if (consent !== true || rights !== true) {
        throw createRequestError(400,
            'Persetujuan pengiriman URL dan pernyataan hak memakai konten wajib dicentang sebelum proses dimulai.');
    }
    if (typeof url !== 'string' || !url.trim() || url.length > 2000) {
        throw createRequestError(400, 'URL wajib diisi dan maksimal 2000 karakter.');
    }
    const options = {};
    if (tool === 'mp4') {
        options.height = [0, 144, 240, 360, 480, 720, 1080].includes(body.height) ? body.height : 720;
    } else if (tool === 'mp3') {
        options.bitrate = [64, 128, 192, 320].includes(body.bitrate) ? body.bitrate : 192;
    } else if (tool === 'subtitle') {
        options.lang = ['id', 'en', 'id-en', 'all'].includes(body.lang) ? body.lang : 'id-en';
        options.auto = body.auto === true;
    } else if (tool === 'playlist' || tool === 'channel') {
        options.format = body.format === 'mp4' ? 'mp4' : 'mp3';
    }
    if (unggulanQueue.length >= 4) {
        throw createRequestError(429, 'Antrean Unggulan sedang penuh. Coba lagi beberapa menit lagi.');
    }
    const validUrl = await validatePublicUrl(url);
    if (isUnggulanRateLimited(clientIp(request))) {
        throw createRequestError(429, 'Batas 10 proses Unggulan per jam tercapai. Tunggu sebentar lalu coba lagi.');
    }
    await requireYtdlp();
    const job = {
        id: crypto.randomBytes(12).toString('hex'),
        token: crypto.randomBytes(24).toString('hex'),
        tool,
        url: validUrl.href,
        options,
        status: 'antre',
        message: 'Menunggu antrean…',
        createdAt: Date.now(),
        finishedAt: 0,
        dir: '',
        file: '',
        fileName: '',
        size: 0,
        result: null,
        proc: null
    };
    unggulanJobs.set(job.id, job);
    unggulanQueue.push(job);
    pumpUnggulanQueue();
    sendJson(response, 202, { ok: true, jobId: job.id, token: job.token, status: job.status });
}

function findUnggulanJob(url) {
    const id = url.searchParams.get('id') || '';
    const token = url.searchParams.get('token') || '';
    const job = unggulanJobs.get(id);
    if (!job || token.length !== job.token.length ||
        !crypto.timingSafeEqual(Buffer.from(token), Buffer.from(job.token))) {
        throw createRequestError(404, 'Proses tidak ditemukan atau sudah kedaluwarsa. Mulai lagi dari tool-nya.');
    }
    return job;
}

async function handleUnggulan(request, response, pathname, requestUrl) {
    if (pathname === '/api/unggulan' && request.method === 'POST') {
        await handleUnggulanCreate(request, response);
        return true;
    }
    if (pathname === '/api/unggulan/job' && request.method === 'GET') {
        const job = findUnggulanJob(requestUrl);
        sendJson(response, 200, {
            ok: true,
            status: job.status,
            message: job.message,
            fileName: job.fileName,
            size: job.size,
            result: job.result
        });
        return true;
    }
    if (pathname === '/api/unggulan/cancel' && request.method === 'POST') {
        const body = await readJsonBody(request);
        const job = findUnggulanJob(new URL(
            `/api/unggulan/cancel?id=${encodeURIComponent(body.id || '')}&token=${encodeURIComponent(body.token || '')}`,
            'http://localhost'));
        if (job.status === 'antre' || job.status === 'jalan') {
            job.status = 'batal';
            job.message = 'Proses dibatalkan pengguna.';
            job.finishedAt = Date.now();
            if (job.proc) {
                try { process.kill(-job.proc.pid, 'SIGKILL'); } catch { /* sudah mati */ }
            }
        }
        sendJson(response, 200, { ok: true, status: job.status });
        return true;
    }
    if (pathname === '/api/unggulan/file' && request.method === 'GET') {
        const job = findUnggulanJob(requestUrl);
        if (job.status !== 'selesai' || !job.file) {
            throw createRequestError(404, 'File hasil belum siap atau sudah dihapus. Mulai lagi dari tool-nya.');
        }
        const stat = await fs.promises.stat(job.file).catch(() => null);
        if (!stat) throw createRequestError(404, 'File hasil sudah dihapus dari server. Mulai lagi dari tool-nya.');
        response.writeHead(200, {
            'Content-Type': 'application/octet-stream',
            'Content-Length': stat.size,
            'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(job.fileName)}`,
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff'
        });
        const stream = fs.createReadStream(job.file);
        stream.pipe(response);
        stream.on('end', () => cleanupUnggulanJob(job));
        stream.on('error', () => response.destroy());
        return true;
    }
    return false;
}


async function handleRequest(request, response) {
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
        sendJson(response, 400, { error: 'URL request tidak valid.' });
        return;
    }

    if (pathname === '/api/feedback' && request.method === 'POST') {
        await handleFeedback(request, response);
        return;
    }
    if (pathname === '/api/online' && request.method === 'POST') {
        await handleOnline(request, response);
        return;
    }
    if (pathname.startsWith('/api/unggulan')) {
        const requestUrl = new URL(request.url, 'http://localhost');
        if (await handleUnggulan(request, response, pathname, requestUrl)) return;
    }
    if (pathname.startsWith('/api/')) {
        sendJson(response, 404, { error: 'Endpoint tidak ditemukan.' });
        return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
        sendJson(response, 405, { error: 'Method tidak diizinkan.' });
        return;
    }

    const filePath = resolveStaticFile(pathname);
    if (!filePath) {
        sendJson(response, 404, { error: 'File tidak ditemukan.' });
        return;
    }

    try {
        const contents = await fs.promises.readFile(filePath);
        response.writeHead(200, {
            'Content-Type': contentTypeFor(filePath),
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff'
        });
        response.end(request.method === 'HEAD' ? undefined : contents);
    } catch (error) {
        if (error.code === 'ENOENT' || error.code === 'EISDIR') {
            sendJson(response, 404, { error: 'File tidak ditemukan.' });
            return;
        }
        throw error;
    }
}

function requestListener(request, response) {
    handleRequest(request, response).catch((error) => {
        if (response.headersSent) {
            response.destroy();
            return;
        }
        const statusCode = error.statusCode || 500;
        if (statusCode >= 500) console.error('Request handling failed.');
        sendJson(response, statusCode, {
            error: error.statusCode ? error.message : 'Terjadi kesalahan pada server.'
        });
    });
}

const server = http.createServer(requestListener);

server.requestTimeout = 60000; // tool Online bisa memeriksa beberapa sumber berurutan
server.headersTimeout = 10000;

const port = Number(process.env.PORT) || 3000;
if (require.main === module) server.listen(port, process.env.HOST || '0.0.0.0', () => {
    console.log(`Toolsku server berjalan pada port ${port}.`);
    // Revisi 1: pastikan aset tool berat ada; bila tidak, ekstrak
    // ZIP-nya tidak bersih/lengkap dan tool Heavy akan gagal muat.
    const heavyAssets = [
        'assets/heavy17/pdfbastion/entry.js',
        'assets/heavy17/reamkit/reamkit.min.esm.js',
        'js/heavy17-worker.js'
    ];
    const missing = heavyAssets.filter(rel => !fs.existsSync(path.join(ROOT, rel)));
    if (missing.length) {
        console.warn(`PERINGATAN: aset tool berat tidak ditemukan: ${missing.join(', ')}. Ekstrak ulang ZIP terbaru ke folder kosong yang baru, lalu jalankan node server.js dari folder itu.`);
    } else {
        console.log('Aset tool berat (assets/heavy17) ditemukan.');
    }
    console.log(`Telegram feedback configuration: ${botToken && chatId ? 'ready' : 'missing'}.`);
    // Kelompok 24 Unggulan butuh yt-dlp + ffmpeg di server.
    Promise.all([checkBinary(YTDLP_BIN, ['--version']), checkBinary(FFMPEG_BIN, ['-version'])])
        .then(([ytdlp, ffmpeg]) => {
            ytdlpVersionCache = ytdlp;
            console.log(ytdlp
                ? `Unggulan yt-dlp ditemukan: ${ytdlp}${ffmpeg ? '' : ' (PERINGATAN: ffmpeg tidak ditemukan, gabung/konversi bisa gagal)'}`
                : 'PERINGATAN: yt-dlp tidak ditemukan; tool Unggulan akan berpesan jelas. Install: pip install -U yt-dlp (dan ffmpeg), atau atur YTDLP_PATH/FFMPEG_PATH.');
        });
});

module.exports = { requestListener, clientIp, isPublicIp, validatePublicUrl, fetchPublic, tlsCheckRaw, sslInfo, faviconInfo, safetyInfo, urlHeuristics, securityHeaderSummary, safeFileName, ytdlpErrorMessage, metadataSummary, zipStoreToFile, UNGGULAN_LIMITS, server };
