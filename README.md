<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0EA5E9,100:38BDF8&height=220&section=header&text=Toolsku&fontSize=90&fontColor=ffffff&fontAlignY=38&desc=All-in-One%20Online%20Tools&descAlignY=62&descSize=22" alt="Toolsku — All-in-One Online Tools" width="100%" />

276 tools dalam satu tempat, langsung dari browser. Cepat, praktis, gratis, dan tanpa login.

[![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-000000?style=for-the-badge&logo=javascript&logoColor=F7DF1E)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Tools](https://img.shields.io/badge/Tools-276-0EA5E9?style=for-the-badge)](https://toolsku-ochre.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/ReyhanClazee/toolsku?style=for-the-badge)](https://github.com/ReyhanClazee/toolsku/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/ReyhanClazee/toolsku?style=for-the-badge)](https://github.com/ReyhanClazee/toolsku/forks)

**[Buka Toolsku](https://toolsku-ochre.vercel.app)**

</div>

Toolsku mementingkan keamanan pengguna saat mengubah dan mengedit file. Sebagian besar tools diproses langsung di perangkat pengguna tanpa diunggah ke server, sehingga file terhindar dari kebocoran data. Cepat, praktis, gratis, dan tanpa login.

## Kenapa Toolsku?

- **Privasi dan keamanan file** — tools berlabel *Local Processing* memproses file sepenuhnya di browser. File tidak diunggah, tidak disimpan, dan tidak dikirim ke layanan eksternal.
- **276 tools dalam satu tempat** — tidak perlu pindah-pindah website untuk satu urusan.
- **Tanpa login** — buka, pakai, selesai.
- **Jujur soal batasan** — tools yang membutuhkan internet berlabel *Online Required*, dan data hanya dikirim setelah persetujuan pengguna. Tools dengan keterbatasan diberi label *Ada batasan* beserta penjelasannya.

## Kategori Tools

- **PDF** — gabung, pisah, kompres, convert, OCR, edit, tanda tangan, dan lainnya
- **Gambar** — resize, kompres, convert, hapus background, dan lainnya
- **QR Code** — generator dan scanner
- **Audio & Video** — converter, compressor, trimmer, dan lainnya
- **Developer Tools** — formatter, encoder, generator, dan lainnya
- **Kalkulator** — berbagai kalkulator praktis
- **Teks & Data** — pengolah teks, konverter data, dan lainnya
- **Unggulan** — tools online seperti MP4/MP3 downloader, playlist, subtitle, metadata extractor, currency converter, DNS lookup, dan SSL checker

## Privasi

- Tools *Local Processing* berjalan 100% di perangkat pengguna.
- Tools *Online Required* hanya mengirim data yang diperlukan, setelah pengguna mencentang persetujuan yang menyebutkan tujuannya.
- Jangan kirim data yang sangat sensitif ke tools online. Retensi data mengikuti kebijakan penyedia layanan terkait.
- Password dan token yang dimasukkan ke tools tidak disimpan otomatis.

## Menjalankan Secara Lokal

```bash
git clone https://github.com/ReyhanClazee/toolsku.git
cd toolsku
node server.js
```

Lalu buka `http://localhost:3000`.

Mode lokal menjalankan seluruh tools, termasuk backend untuk tools online dan kategori Unggulan. Tools Unggulan membutuhkan [yt-dlp](https://github.com/yt-dlp/yt-dlp) dan [ffmpeg](https://ffmpeg.org/) terpasang di komputer/server yang menjalankan Toolsku.

Konfigurasi feedback Telegram bersifat opsional: salin `TELEGRAM.env_example` menjadi `TELEGRAM.env`, isi token bot dan chat ID, lalu restart server. File `TELEGRAM.env` tidak boleh di-commit atau dibagikan.

## Deployment

Toolsku dapat di-deploy ke Vercel. Versi Vercel memakai batas yang lebih kecil untuk tools Unggulan dibanding mode lokal, dan sebagian situs sumber dapat menolak permintaan dari IP server.

## Catatan Penggunaan

Gunakan tools downloader hanya untuk konten yang memang lo punya hak untuk mengunduhnya. Toolsku tidak menyediakan bypass DRM, konten privat, atau konten berbayar.

---

Dibuat oleh [Reyhan](https://github.com/ReyhanClazee).

## Lisensi

Toolsku dirilis di bawah [Lisensi MIT](LICENSE). Bebas dipakai, diubah, dan didistribusikan, termasuk untuk keperluan komersial, selama pemberitahuan hak cipta dan lisensi tetap disertakan.
