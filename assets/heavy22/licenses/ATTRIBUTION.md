# Atribusi aset Kelompok 22 (PDF OCR)

Aset di `assets/heavy22/ocr/` hanya dimuat dari situs ini sendiri
(same-origin) saat tool PDF OCR dijalankan. Tidak ada unduhan model,
font, atau data bahasa dari CDN saat runtime.

- `tesseract.min.js`, `worker.min.js` — tesseract.js 7.0.0,
  Apache-2.0. Lisensi: `tesseract.js-Apache-2.0.txt`.
- `core/tesseract-core-*-lstm.wasm.js` — tesseract.js-core 7.0.0
  (mesin Tesseract/Leptonica terkompilasi WebAssembly), Apache-2.0.
  Lisensi: `tesseract.js-core-Apache-2.0.txt`. Hanya satu varian
  (relaxedsimd/simd/biasa) yang diunduh browser sesuai dukungan CPU.
- `lang/eng.traineddata.gz`, `lang/ind.traineddata.gz` — data bahasa
  tessdata_fast (Inggris + Indonesia), Apache-2.0, commit
  87416418657359cb625c412a48b6e1d6d41c29bd.
  Lisensi: `tessdata_fast-Apache-2.0.txt`.

Background Remover dan Video Muter tidak memakai model/library baru:
Canvas/MediaRecorder bawaan browser.
