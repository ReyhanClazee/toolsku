// Worker Kelompok 17-18 (Heavy 5 PDF): menjalankan PDFBastion 1.2.1
// (commit 3cea82ba) dan Reamkit 1.40.1 (commit bf3799bc) di luar
// thread UI. Aset self-host same-origin, dimuat malas hanya saat
// tool Heavy dipakai. Isi file/password hanya lewat postMessage
// lokal; tidak ada request ke luar origin (font Reamkit self-host,
// mode default jsDelivr tidak pernah dipakai). Thread utama
// menghentikan worker ini saat selesai/timeout/batal.
const ASSET = new URL('../assets/heavy17/', import.meta.url);
const LIMITS = { maxPages: 100, maxInputBytes: 10 * 1024 * 1024, timeoutMs: 30000 };

// Revisi 1: kegagalan memuat modul aset (mis. server lama yang
// belum mengizinkan folder assets/ masih berjalan, atau ekstrak
// ZIP tidak bersih) diterjemahkan jadi pesan Indonesia yang
// jelas, bukan raw "Failed to fetch dynamically imported module".
function assetLoadError() {
    const e = new Error('Library berat gagal dimuat dari situs ini. Biasanya karena server lama masih berjalan atau hasil ekstrak ZIP tercampur versi lama. Solusi: hentikan server (Ctrl+C), ekstrak ZIP terbaru ke folder kosong yang baru, jalankan lagi node server.js dari folder itu, lalu muat ulang halaman (Ctrl+Shift+R).');
    e.code = 'ASSET_LOAD_FAILED';
    return e;
}

let bastionPromise = null;
function loadBastion() {
    if (!bastionPromise) {
        bastionPromise = import(new URL('pdfbastion/entry.js', ASSET).href).catch(() => {
            bastionPromise = null;
            throw assetLoadError();
        }).then(lib => {
            lib.configure({
                // Jalan inline di worker ini: UI tidak freeze dan
                // timeout thread utama bisa terminate prosesnya.
                workers: { enabled: false },
                wasm: { baseUrl: new URL('pdfbastion/wasm/', ASSET).href },
                limits: LIMITS
            });
            return lib;
        });
    }
    return bastionPromise;
}

let reamkitPromise = null;
function loadReamkit() {
    if (!reamkitPromise) {
        reamkitPromise = (async () => {
            const [lib, regular, bold] = await Promise.all([
                import(new URL('reamkit/reamkit.min.esm.js', ASSET).href)
                    .catch(() => { throw assetLoadError(); }),
                fetch(new URL('reamkit/fonts/LiberationSans-Regular.ttf', ASSET)).then(r => {
                    if (!r.ok) throw assetLoadError();
                    return r.arrayBuffer();
                }),
                fetch(new URL('reamkit/fonts/LiberationSans-Bold.ttf', ASSET)).then(r => {
                    if (!r.ok) throw assetLoadError();
                    return r.arrayBuffer();
                })
            ]);
            return {
                Ream: lib.Ream,
                fonts: { regular: new Uint8Array(regular), bold: new Uint8Array(bold) }
            };
        })();
    }
    return reamkitPromise;
}

function isZipMagic(bytes) {
    return bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4B
        && bytes[2] === 0x03 && bytes[3] === 0x04;
}

// Reamkit degradasi diam-diam pada file rusak: ter-parse sebagai
// PDF kosong. Isi kosong ditolak jelas, bukan hasil kosong.
function reamkitRequireContent(doc) {
    const body = (doc.flow && doc.flow.body) || [];
    const meaningful = body.some(b => b.kind === 'table' || b.kind === 'image'
        || (b.paragraph && (b.paragraph.runs || []).some(r => String(r.text || '').trim())));
    if (!meaningful) {
        throw new Error('Tidak ada isi yang bisa dibaca dari PDF ini — file mungkin rusak atau hanya berisi gambar scan tanpa teks. Coba file lain.');
    }
}

function reamkitPageLimit(doc) {
    const body = (doc.flow && doc.flow.body) || [];
    const pages = 1 + body.filter(b => b.paragraph
        && b.paragraph.properties && b.paragraph.properties.pageBreakBefore).length;
    if (pages > LIMITS.maxPages) {
        const err = new Error('Melebihi batas halaman tool berat ini.');
        err.code = 'LIMIT_EXCEEDED';
        throw err;
    }
    return pages;
}

function lossMessages(losses) {
    return (losses || []).map(l => String((l && (l.message || l.detail)) || l)).slice(0, 20);
}

function warningsCollector(list) {
    return w => list.push({ code: w.code || '', message: String(w.message || '') });
}

const OPS = {
    async redact({ bytes, areas, text }) {
        const { pdf } = await loadBastion();
        const warnings = [];
        const out = await pdf(bytes).redact({ areas, text })
            .save({ onWarning: warningsCollector(warnings) });
        return { bytes: out, warnings };
    },
    async protect({ bytes, password }) {
        const { pdf } = await loadBastion();
        const warnings = [];
        const out = await pdf(bytes)
            // ownerPassword sengaja tidak diisi: library membuat owner
            // acak (owner = user ditolak library), jadi izin bawaan
            // terkunci sampai proteksi dibuka dengan password user.
            .protect({ userPassword: password, algorithm: 'aes-256' })
            .save({ onWarning: warningsCollector(warnings) });
        return { bytes: out, warnings };
    },
    async unlock({ bytes, password }) {
        const { pdf } = await loadBastion();
        const warnings = [];
        const out = await pdf(bytes, { password }).unlock()
            .save({ onWarning: warningsCollector(warnings) });
        return { bytes: out, warnings };
    },
    async repair({ bytes }) {
        const { pdf } = await loadBastion();
        const warnings = [];
        const out = await pdf(bytes).repair()
            .save({ onWarning: warningsCollector(warnings) });
        // Hasil hanya diterima bila bisa dibuka lagi dan punya halaman.
        const info = await pdf(out).info();
        return { bytes: out, warnings, pages: info.pageCount ?? null };
    },
    async compare({ a, b }) {
        const { compare } = await loadBastion();
        // dpi 72 membatasi piksel render halaman A4 ~595x842.
        const result = await compare(a, b, { dpi: 72 });
        return {
            identical: result.identical,
            pages: result.pages.map(p => ({
                a: p.a ?? null, b: p.b ?? null, status: p.status,
                visualDiff: p.visualDiff ?? null,
                areas: (p.areas || []).length,
                textChanges: (p.textChanges || []).slice(0, 200)
                    .map(c => ({ type: c.type, text: String(c.text).slice(0, 200) })),
                image: p.image && p.image.bytes ? p.image.bytes : null
            }))
        };
    },
    async docx({ bytes }) {
        const { Ream, fonts } = await loadReamkit();
        const doc = Ream.parse(bytes);
        if (doc.format !== 'docx') {
            throw new Error('File ini bukan DOCX yang dikenali. Pilih file .docx yang benar (bukan .doc lama).');
        }
        const report = await doc.convertWithReport('pdf', { fonts });
        if (!report.bytes || report.bytes.length < 100) {
            throw new Error('Hasil konversi kosong — file DOCX mungkin rusak. Coba file lain.');
        }
        const head = new TextDecoder().decode(report.bytes.slice(0, 5));
        if (head !== '%PDF-') {
            throw new Error('Hasil konversi bukan PDF valid — file DOCX mungkin rusak.');
        }
        return {
            bytes: report.bytes,
            losses: (report.losses || []).map(l => String(l.message || l)).slice(0, 20),
            parseLosses: (doc.losses || []).map(l => String(l.message || l)).slice(0, 20)
        };
    },
    // Kelompok 18: PDF -> Word (DOCX) dan PDF -> PDF/A-2b via
    // Reamkit font self-host. Hasil kosong/bukan format ditolak:
    // Reamkit bisa degradasi diam-diam pada file rusak (spike).
    async pdf2docx({ bytes }) {
        const { Ream, fonts } = await loadReamkit();
        let doc;
        try { doc = Ream.parse(bytes); } catch (e) {
            if (e && e.name === 'WrongPasswordError') {
                const err = new Error('PDF ini berpassword. Buka dulu proteksinya dengan PDF Protect AES-256 + Unlock, lalu ubah hasilnya.');
                err.code = 'PASSWORD_REQUIRED';
                throw err;
            }
            throw e;
        }
        if (doc.format !== 'pdf') {
            throw new Error('File ini bukan PDF yang dikenali. Pilih file PDF yang benar.');
        }
        reamkitRequireContent(doc);
        const pages = reamkitPageLimit(doc);
        const report = await doc.convertWithReport('docx', { fonts });
        if (!report.bytes || report.bytes.length < 100 || !isZipMagic(report.bytes)) {
            throw new Error('Hasil konversi kosong — PDF mungkin rusak atau hanya berisi gambar scan tanpa teks. Coba file lain.');
        }
        return {
            bytes: report.bytes, pages,
            losses: lossMessages(report.losses),
            parseLosses: lossMessages(doc.losses)
        };
    },
    async pdf2pdfa({ bytes }) {
        const { Ream, fonts } = await loadReamkit();
        let doc;
        try { doc = Ream.parse(bytes); } catch (e) {
            if (e && e.name === 'WrongPasswordError') {
                const err = new Error('PDF ini berpassword. Buka dulu proteksinya dengan PDF Protect AES-256 + Unlock, lalu ubah hasilnya.');
                err.code = 'PASSWORD_REQUIRED';
                throw err;
            }
            throw e;
        }
        if (doc.format !== 'pdf') {
            throw new Error('File ini bukan PDF yang dikenali. Pilih file PDF yang benar.');
        }
        reamkitRequireContent(doc);
        const pages = reamkitPageLimit(doc);
        const report = await doc.convertWithReport('pdf', { fonts, pdfA: 'PDF/A-2b' });
        if (!report.bytes || report.bytes.length < 100
            || new TextDecoder().decode(report.bytes.slice(0, 5)) !== '%PDF-') {
            throw new Error('Hasil konversi kosong — PDF mungkin rusak. Coba file lain.');
        }
        return {
            bytes: report.bytes, pages,
            losses: lossMessages(report.losses),
            parseLosses: lossMessages(doc.losses)
        };
    },
    // Kelompok 19: PDF -> Markdown via Reamkit font self-host.
    async pdf2md({ bytes }) {
        const { Ream, fonts } = await loadReamkit();
        let doc;
        try { doc = Ream.parse(bytes); } catch (e) {
            if (e && e.name === 'WrongPasswordError') {
                const err = new Error('PDF ini berpassword. Buka dulu proteksinya dengan PDF Protect AES-256 + Unlock, lalu ubah hasilnya.');
                err.code = 'PASSWORD_REQUIRED';
                throw err;
            }
            throw e;
        }
        if (doc.format !== 'pdf') {
            throw new Error('File ini bukan PDF yang dikenali. Pilih file PDF yang benar.');
        }
        reamkitRequireContent(doc);
        const pages = reamkitPageLimit(doc);
        const report = await doc.convertWithReport('md', { fonts });
        const text = report.bytes ? new TextDecoder().decode(report.bytes) : '';
        if (!text.trim()) {
            throw new Error('Hasil Markdown kosong — PDF mungkin rusak atau hanya berisi gambar scan tanpa teks. Coba file lain.');
        }
        return {
            text, pages,
            losses: lossMessages(report.losses),
            parseLosses: lossMessages(doc.losses)
        };
    },
    async pptx({ bytes }) {
        const { Ream, fonts } = await loadReamkit();
        const doc = Ream.parse(bytes);
        if (doc.format !== 'pptx') {
            throw new Error('File ini bukan PPTX yang dikenali. Pilih file .pptx yang benar.');
        }
        const report = await doc.convertWithReport('pdf', { fonts });
        if (!report.bytes || report.bytes.length < 100) {
            throw new Error('Hasil konversi kosong — file PPTX mungkin rusak. Coba file lain.');
        }
        const head = new TextDecoder().decode(report.bytes.slice(0, 5));
        if (head !== '%PDF-') {
            throw new Error('Hasil konversi bukan PDF valid — file PPTX mungkin rusak.');
        }
        return {
            bytes: report.bytes,
            losses: (report.losses || []).map(l => String(l.message || l)).slice(0, 20),
            parseLosses: (doc.losses || []).map(l => String(l.message || l)).slice(0, 20)
        };
    }
};

self.onmessage = async event => {
    const { id, op, payload } = event.data || {};
    try {
        if (!OPS[op]) throw new Error('Operasi tidak dikenal.');
        const result = await OPS[op](payload || {});
        const transfer = [];
        if (result.bytes) transfer.push(result.bytes.buffer);
        if (Array.isArray(result.pages)) {
            for (const p of result.pages) if (p.image) transfer.push(p.image.buffer);
        }
        self.postMessage({ id, ok: true, result }, transfer);
    } catch (e) {
        self.postMessage({
            id, ok: false,
            code: e && e.code ? String(e.code) : '',
            message: String((e && e.message) || e)
        });
    }
};
