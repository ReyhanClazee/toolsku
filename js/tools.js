        // Kelompok 1 + 2 + 3 (17 tools Tahap 2) + Kelompok 4 PDF + Kelompok 5 Data (Tahap 3)
        // + Kelompok 6-14 Easy 20 + Kelompok 15-16 Normal 10 + Kelompok 17-18 Heavy 5 PDF + revisi + Kelompok 19 Normal 10 + Kelompok 20 Heavy 5 Audio/Video
        // + Kelompok 21 Heavy 5 Video + Kelompok 22 Heavy Lokal (Background Remover, PDF OCR, Video Muter; Audio to Text dibatalkan Reyhan)
        // + Kelompok 23 Online Krusial (8 tool Online) + Kelompok 24 Unggulan (8 Online dipindah ke Unggulan + 6 tool yt-dlp Online): total 276 tools.
        // Kategori lain belum ditampilkan sampai tools-nya ada.
        const allTools = [
            { id: 'word-counter', name: 'Word Counter', desc: 'Hitung kata, karakter, kalimat, dan paragraf', category: 'Text Tools', icon: 'hash', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'case-converter', name: 'Case Converter', desc: 'Ubah huruf besar/kecil, camelCase, snake_case, dll', category: 'Text Tools', icon: 'type', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'text-cleaner', name: 'Text Cleaner', desc: 'Rapikan spasi berlebih dan baris kosong', category: 'Text Tools', icon: 'eraser', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'json-formatter-validator', name: 'JSON Formatter & Validator', desc: 'Format, minify, dan validasi JSON', category: 'Developer & Programming Tools', icon: 'braces', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'base64-encoder', name: 'Base64 Encoder', desc: 'Encode teks (UTF-8) menjadi Base64', category: 'Developer & Programming Tools', icon: 'binary', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'base64-decoder', name: 'Base64 Decoder', desc: 'Decode Base64 kembali menjadi teks (UTF-8)', category: 'Developer & Programming Tools', icon: 'file-text', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'qr-generator', name: 'QR Code Generator', desc: 'Buat QR code dari teks atau URL, unduh PNG', category: 'QR Code & Barcode Tools', icon: 'qr-code', bg: 'bg-slate-100 border-slate-200', color: 'text-slate-700', popular: true },
            { id: 'qr-scanner', name: 'QR Code Scanner', desc: 'Baca QR code dari gambar, lokal di perangkat', category: 'QR Code & Barcode Tools', icon: 'scan-qr-code', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'color-picker', name: 'Color Picker', desc: 'Pilih warna, lihat HEX, RGB, dan HSL', category: 'Design & Creator Tools', icon: 'pipette', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'color-converter', name: 'Color Converter', desc: 'Konversi warna HEX, RGB, HSL, HSV, dan CMYK', category: 'Design & Creator Tools', icon: 'palette', bg: 'bg-orange-50 border-orange-100', color: 'text-orange-600', popular: true },
            { id: 'basic-calculator', name: 'Basic Calculator', desc: 'Kalkulator dasar dengan urutan operasi benar', category: 'Calculator & Unit Converter', icon: 'calculator', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'unit-converter', name: 'Unit Converter', desc: 'Konversi panjang, berat, suhu, volume, kecepatan, luas, data, waktu', category: 'Calculator & Unit Converter', icon: 'ruler', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'pomodoro-timer', name: 'Pomodoro Timer', desc: 'Timer fokus dan istirahat bergantian', category: 'Productivity & Everyday Tools', icon: 'timer', bg: 'bg-red-50 border-red-100', color: 'text-red-600', popular: true },
            { id: 'image-resizer', name: 'Image Resizer', desc: 'Ubah ukuran gambar (piksel atau persen), atur kualitas JPEG/WebP, lokal', category: 'Image Tools', icon: 'expand', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-converter', name: 'Image Converter', desc: 'Konversi gambar PNG, JPEG, dan WebP, atur kualitas JPEG/WebP', category: 'Image Tools', icon: 'file-image', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'image-cropper', name: 'Image Cropper', desc: 'Potong gambar, preset rasio 1:1, 4:3, 16:9', category: 'Image Tools', icon: 'crop', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'image-compressor', name: 'Image Compressor', desc: 'Kecilkan ukuran file gambar, atur kualitas', category: 'Image Tools', icon: 'minimize-2', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'pdf-merger', name: 'PDF Merger', desc: 'Gabung beberapa PDF jadi satu, urutan bisa diatur, lokal', category: 'PDF & Document Tools', icon: 'combine', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-splitter', name: 'PDF Splitter', desc: 'Ambil rentang halaman PDF atau pisah tiap halaman', category: 'PDF & Document Tools', icon: 'scissors', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-to-pdf', name: 'Image to PDF', desc: 'Ubah beberapa gambar menjadi satu PDF, urutan bisa diatur', category: 'PDF & Document Tools', icon: 'image-plus', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'pdf-to-image', name: 'PDF to Image', desc: 'Render halaman PDF menjadi gambar PNG atau JPEG', category: 'PDF & Document Tools', icon: 'images', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-page-organizer', name: 'PDF Page Organizer', desc: 'Thumbnail halaman: seret urutan, tambah kosong, putar, hapus', category: 'PDF & Document Tools', icon: 'layers', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'csv-viewer', name: 'CSV Viewer', desc: 'Lihat CSV sebagai tabel, cari dan urutkan per kolom, lokal', category: 'Spreadsheet & Data Tools', icon: 'table', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'csv-editor', name: 'CSV Editor', desc: 'Edit sel CSV, tambah/hapus baris dan kolom, download hasil', category: 'Spreadsheet & Data Tools', icon: 'square-pen', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'csv-to-json', name: 'CSV to JSON', desc: 'Ubah CSV berheader menjadi array objek JSON', category: 'Spreadsheet & Data Tools', icon: 'file-json', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'json-to-csv', name: 'JSON to CSV', desc: 'Ubah array objek JSON menjadi CSV', category: 'Spreadsheet & Data Tools', icon: 'file-spreadsheet', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'duplicate-remover', name: 'Duplicate Remover', desc: 'Hapus baris duplikat dari teks atau CSV', category: 'Spreadsheet & Data Tools', icon: 'copy-x', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'data-cleaner', name: 'Data Cleaner', desc: 'Bersihkan spasi, baris kosong, duplikat, dan huruf data', category: 'Spreadsheet & Data Tools', icon: 'sparkles', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'data-comparison', name: 'Data Comparison', desc: 'Bandingkan dua daftar: hanya di A, hanya di B, dan yang sama', category: 'Spreadsheet & Data Tools', icon: 'git-compare-arrows', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'character-counter', name: 'Character Counter', desc: 'Hitung karakter dengan dan tanpa spasi secara langsung', category: 'Text Tools', icon: 'case-sensitive', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'sentence-counter', name: 'Sentence Counter', desc: 'Perkiraan jumlah kalimat dari tanda baca', category: 'Text Tools', icon: 'pilcrow', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'reading-time-calculator', name: 'Reading Time Calculator', desc: 'Perkiraan waktu baca, kecepatan kata/menit bisa diatur', category: 'Text Tools', icon: 'book-open', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'text-reverser', name: 'Text Reverser', desc: 'Balik teks per karakter Unicode aman atau per kata', category: 'Text Tools', icon: 'arrow-left-right', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'find-and-replace', name: 'Find & Replace', desc: 'Cari dan ganti teks, opsi peka huruf dan jumlah penggantian', category: 'Text Tools', icon: 'replace', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'text-sorter', name: 'Text Sorter', desc: 'Urutkan baris A-Z, Z-A, atau numerik', category: 'Text Tools', icon: 'arrow-down-a-z', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'text-repeater', name: 'Text Repeater', desc: 'Ulangi teks dengan jumlah dan pemisah pilihan', category: 'Text Tools', icon: 'repeat', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'text-to-slug', name: 'Text to Slug', desc: 'Ubah judul jadi slug URL, aksen dibersihkan', category: 'Text Tools', icon: 'link', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'lorem-ipsum-generator', name: 'Lorem Ipsum Generator', desc: 'Buat teks contoh paragraf, kalimat, atau kata', category: 'Text Tools', icon: 'align-left', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'morse-code-converter', name: 'Morse Code Converter', desc: 'Konversi teks ke Morse dan Morse ke teks', category: 'Text Tools', icon: 'radio', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'url-encoder', name: 'URL Encoder', desc: 'Encode teks atau URL menjadi persen-encoding', category: 'Developer & Programming Tools', icon: 'link-2', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'url-decoder', name: 'URL Decoder', desc: 'Decode persen-encoding, input rusak ditolak jelas', category: 'Developer & Programming Tools', icon: 'unlink', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'uuid-generator', name: 'UUID Generator', desc: 'Buat UUID v4 acak, salin satu atau semuanya', category: 'Developer & Programming Tools', icon: 'fingerprint', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'unix-timestamp-converter', name: 'Unix Timestamp Converter', desc: 'Timestamp detik/milidetik ke tanggal dan sebaliknya, lokal + UTC', category: 'Developer & Programming Tools', icon: 'calendar-clock', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'http-status-code-reference', name: 'HTTP Status Code Reference', desc: 'Cari arti kode status HTTP umum, referensi lokal', category: 'Developer & Programming Tools', icon: 'globe', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'percentage-calculator', name: 'Percentage Calculator', desc: 'Persen dari nilai, nilai berapa persen, persen naik/turun', category: 'Calculator & Unit Converter', icon: 'percent', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'discount-calculator', name: 'Discount Calculator', desc: 'Harga akhir dan hemat setelah diskon, format Rupiah', category: 'Calculator & Unit Converter', icon: 'badge-percent', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'age-calculator', name: 'Age Calculator', desc: 'Umur tahun, bulan, hari dari tanggal lahir', category: 'Calculator & Unit Converter', icon: 'cake', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'date-calculator', name: 'Date Calculator', desc: 'Selisih dua tanggal dan tambah/kurang hari', category: 'Calculator & Unit Converter', icon: 'calendar-range', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'roman-numeral-converter', name: 'Roman Numeral Converter', desc: 'Angka 1-3999 ke Romawi dan sebaliknya', category: 'Calculator & Unit Converter', icon: 'landmark', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'countdown-timer', name: 'Countdown Timer', desc: 'Timer hitung mundur jam, menit, detik dengan jeda dan reset', category: 'Productivity & Everyday Tools', icon: 'hourglass', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'stopwatch', name: 'Stopwatch', desc: 'Stopwatch mulai, jeda, reset, dan catat lap', category: 'Productivity & Everyday Tools', icon: 'watch', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'random-number-generator', name: 'Random Number Generator', desc: 'Angka acak dalam rentang, opsi semua unik, pakai crypto', category: 'Productivity & Everyday Tools', icon: 'dices', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'random-name-picker', name: 'Random Name Picker', desc: 'Pilih satu nama acak dari daftar, bisa berulang', category: 'Productivity & Everyday Tools', icon: 'shuffle', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'decision-maker', name: 'Decision Maker', desc: 'Bingung memilih? Satu pilihan dipilihkan secara acak', category: 'Productivity & Everyday Tools', icon: 'scale', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'calendar-generator', name: 'Calendar Generator', desc: 'Kalender bulan dan tahun apa pun, termasuk kabisat', category: 'Productivity & Everyday Tools', icon: 'calendar-days', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'world-clock', name: 'World Clock', desc: 'Jam sekarang di Jakarta, Tokyo, London, New York, dll', category: 'Productivity & Everyday Tools', icon: 'clock', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'checklist-maker', name: 'Checklist Maker', desc: 'Buat checklist, centang yang selesai, salin daftarnya', category: 'Productivity & Everyday Tools', icon: 'list-checks', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'color-palette-generator', name: 'Color Palette Generator', desc: 'Palet 5 warna harmoni dari satu warna dasar, salin HEX', category: 'Design & Creator Tools', icon: 'palette', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'gradient-generator', name: 'Gradient Generator', desc: 'Buat CSS linear-gradient dari 2-3 warna dan sudut', category: 'Design & Creator Tools', icon: 'rainbow', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'box-shadow-generator', name: 'Box Shadow Generator', desc: 'Atur offset, blur, spread, warna, opasitas jadi CSS', category: 'Design & Creator Tools', icon: 'box', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'border-radius-generator', name: 'Border Radius Generator', desc: 'Atur radius tiap sudut jadi CSS border-radius', category: 'Design & Creator Tools', icon: 'frame', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'css-glassmorphism-generator', name: 'CSS Glassmorphism Generator', desc: 'Efek kaca blur dan transparan jadi CSS siap pakai', category: 'Design & Creator Tools', icon: 'glass-water', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'css-neumorphism-generator', name: 'CSS Neumorphism Generator', desc: 'Bayangan lembut neumorphism dari warna dasar jadi CSS', category: 'Design & Creator Tools', icon: 'layers', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'placeholder-image-generator', name: 'Placeholder Image Generator', desc: 'Gambar placeholder ukuran, warna, teks, download PNG', category: 'Design & Creator Tools', icon: 'image', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'css-pattern-generator', name: 'CSS Pattern Generator', desc: 'Pola titik, garis, diagonal, kotak murni CSS', category: 'Design & Creator Tools', icon: 'layout-grid', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'gpa-calculator', name: 'GPA Calculator', desc: 'Hitung IPK dari mata kuliah, nilai huruf/angka, dan SKS', category: 'Education & Learning Tools', icon: 'graduation-cap', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'percentage-to-grade', name: 'Percentage to Grade', desc: 'Persentase nilai jadi nilai huruf, skala bisa diatur', category: 'Education & Learning Tools', icon: 'clipboard-check', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'citation-generator', name: 'Citation Generator', desc: 'Sitasi gaya APA sederhana dari penulis, tahun, judul, sumber', category: 'Education & Learning Tools', icon: 'quote', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'essay-word-counter', name: 'Essay Word Counter', desc: 'Hitung kata esai terhadap target, sisa kata langsung', category: 'Education & Learning Tools', icon: 'pen-line', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'remove-duplicate-lines', name: 'Remove Duplicate Lines', desc: 'Hapus baris duplikat, urutan pertama dipertahankan', category: 'Text Tools', icon: 'filter', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'remove-extra-spaces', name: 'Remove Extra Spaces', desc: 'Rapikan spasi berlebih, spasi tepi, dan baris kosong', category: 'Text Tools', icon: 'eraser', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'random-text-generator', name: 'Random Text Generator', desc: 'Teks contoh bahasa Indonesia acak, kata atau kalimat', category: 'Text Tools', icon: 'shuffle', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'unicode-converter', name: 'Unicode Converter', desc: 'Teks ke code point U+0041 dan sebaliknya', category: 'Text Tools', icon: 'type', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'text-to-binary', name: 'Text to Binary', desc: 'Ubah teks jadi biner byte UTF-8 kelompok 8 bit', category: 'Text Tools', icon: 'binary', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'binary-to-text', name: 'Binary to Text', desc: 'Ubah biner 8 bit kembali jadi teks UTF-8', category: 'Text Tools', icon: 'file-text', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'wifi-qr-generator', name: 'WiFi QR Generator', desc: 'QR untuk terhubung WiFi, unduh PNG, lokal', category: 'QR Code & Barcode Tools', icon: 'wifi', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'vcard-qr-generator', name: 'vCard QR Generator', desc: 'QR kartu kontak nama, telepon, email, organisasi', category: 'QR Code & Barcode Tools', icon: 'contact', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'email-qr-generator', name: 'Email QR Generator', desc: 'QR draf email mailto dengan subjek dan isi', category: 'QR Code & Barcode Tools', icon: 'mail', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'phone-qr-generator', name: 'Phone QR Generator', desc: 'QR nomor telepon tel: untuk layar panggilan', category: 'QR Code & Barcode Tools', icon: 'phone', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'scientific-calculator', name: 'Scientific Calculator', desc: 'sin, cos, tan, log, ln, akar, pangkat, pi, e', category: 'Calculator & Unit Converter', icon: 'sigma', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'tax-calculator', name: 'Tax Calculator', desc: 'Pajak dari tarif manual dan total bayar, format Rupiah', category: 'Calculator & Unit Converter', icon: 'receipt', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'grade-calculator', name: 'Grade Calculator', desc: 'Nilai akhir dari komponen berbobot total 100%', category: 'Calculator & Unit Converter', icon: 'percent', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'time-duration-calculator', name: 'Time Duration Calculator', desc: 'Durasi hari, jam, menit, detik antara dua waktu', category: 'Calculator & Unit Converter', icon: 'hourglass', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'number-to-words', name: 'Number to Words', desc: 'Angka jadi kata bahasa Indonesia, termasuk desimal', category: 'Calculator & Unit Converter', icon: 'book-open', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'binary-calculator', name: 'Binary Calculator', desc: 'Tambah, kurang, kali, bagi angka biner', category: 'Calculator & Unit Converter', icon: 'binary', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'fuel-cost-calculator', name: 'Fuel Cost Calculator', desc: 'Perkiraan liter dan biaya BBM dari jarak dan konsumsi', category: 'Calculator & Unit Converter', icon: 'fuel', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'loan-calculator', name: 'Loan Calculator', desc: 'Perkiraan cicilan, total bayar, dan total bunga', category: 'Calculator & Unit Converter', icon: 'wallet', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'time-zone-converter', name: 'Time Zone Converter', desc: 'Konversi tanggal-jam antar zona waktu dunia', category: 'Calculator & Unit Converter', icon: 'globe', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'meta-tag-generator', name: 'Meta Tag Generator', desc: 'Meta title, description, keywords, author, robots', category: 'Website & SEO Tools', icon: 'tags', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'json-minifier', name: 'JSON Minifier', desc: 'Rapatkan JSON valid, lihat ukuran sebelum/sesudah', category: 'Developer & Programming Tools', icon: 'file-json', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'xml-formatter', name: 'XML Formatter', desc: 'Indentasi XML, atribut dan CDATA dipertahankan', category: 'Developer & Programming Tools', icon: 'file-code', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'html-formatter', name: 'HTML Formatter', desc: 'Indentasi HTML sebagai teks, tidak dijalankan', category: 'Developer & Programming Tools', icon: 'code', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'css-formatter', name: 'CSS Formatter', desc: 'Indentasi rule dan deklarasi CSS', category: 'Developer & Programming Tools', icon: 'paintbrush', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'javascript-formatter', name: 'JavaScript Formatter', desc: 'Indentasi kurung JavaScript, kode tidak dijalankan', category: 'Developer & Programming Tools', icon: 'braces', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'sql-formatter', name: 'SQL Formatter', desc: 'Kata kunci SQL huruf besar per baris, query tidak dijalankan', category: 'Developer & Programming Tools', icon: 'database', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'code-minifier', name: 'Code Minifier', desc: 'Minify HTML, CSS, atau JavaScript sederhana', category: 'Developer & Programming Tools', icon: 'minimize-2', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'jwt-decoder', name: 'JWT Decoder', desc: 'Baca header dan payload JWT, signature tidak diverifikasi', category: 'Developer & Programming Tools', icon: 'key-round', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'regex-tester', name: 'Regex Tester', desc: 'Uji pola regex, lihat match dan grupnya', category: 'Developer & Programming Tools', icon: 'regex', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'cron-expression-generator', name: 'Cron Expression Generator', desc: 'Buat ekspresi cron 5 field plus penjelasan', category: 'Developer & Programming Tools', icon: 'calendar-clock', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'open-graph-preview', name: 'Open Graph Preview', desc: 'Simulasi kartu OG dan tag-nya, gambar tidak diunduh', category: 'Website & SEO Tools', icon: 'share-2', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'robots-txt-generator', name: 'Robots.txt Generator', desc: 'Aturan Allow/Disallow dan sitemap untuk crawler', category: 'Website & SEO Tools', icon: 'bot', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'sitemap-generator', name: 'Sitemap Generator', desc: 'Daftar URL jadi sitemap XML', category: 'Website & SEO Tools', icon: 'network', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'schema-markup-generator', name: 'Schema Markup Generator', desc: 'JSON-LD Article, FAQ, atau Product', category: 'Website & SEO Tools', icon: 'braces', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'url-parser', name: 'URL Parser', desc: 'Urai protokol, host, port, path, query, hash URL', category: 'Website & SEO Tools', icon: 'link', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'slug-generator', name: 'Slug Generator', desc: 'Judul halaman jadi slug URL bersih', category: 'Website & SEO Tools', icon: 'link-2', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'word-density-checker', name: 'Word Density Checker', desc: 'Frekuensi dan persen kata teratas dalam teks', category: 'Website & SEO Tools', icon: 'bar-chart-3', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'canonical-tag-generator', name: 'Canonical Tag Generator', desc: 'Tag canonical dari URL utama halaman', category: 'Website & SEO Tools', icon: 'bookmark', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'hreflang-generator', name: 'Hreflang Generator', desc: 'Tag hreflang pasangan bahasa dan URL', category: 'Website & SEO Tools', icon: 'languages', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'redirect-generator', name: 'Redirect Generator', desc: 'Aturan redirect Apache, Nginx, atau Netlify', category: 'Website & SEO Tools', icon: 'corner-up-right', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'length-converter', name: 'Length Converter', desc: 'Konversi panjang mm, cm, m, km, inci, kaki, mil', category: 'Calculator & Unit Converter', icon: 'ruler', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'weight-converter', name: 'Weight Converter', desc: 'Konversi berat mg, g, kg, ton, pon, ons', category: 'Calculator & Unit Converter', icon: 'scale', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'temperature-converter', name: 'Temperature Converter', desc: 'Konversi suhu Celsius, Fahrenheit, Kelvin', category: 'Calculator & Unit Converter', icon: 'thermometer', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'area-converter', name: 'Area Converter', desc: 'Konversi luas m², cm², hektare, km², acre', category: 'Calculator & Unit Converter', icon: 'layout-grid', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'volume-converter', name: 'Volume Converter', desc: 'Konversi volume ml, liter, meter kubik, galon', category: 'Calculator & Unit Converter', icon: 'beaker', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'speed-converter', name: 'Speed Converter', desc: 'Konversi kecepatan m/detik, km/jam, mil/jam, knot', category: 'Calculator & Unit Converter', icon: 'gauge', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'storage-converter', name: 'Storage Converter', desc: 'Konversi byte sampai terabyte, basis 1000 vs 1024', category: 'Calculator & Unit Converter', icon: 'hard-drive', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'online-notepad', name: 'Online Notepad', desc: 'Catatan sesi halaman, hitung kata, download .txt', category: 'Productivity & Everyday Tools', icon: 'notebook-pen', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'to-do-list', name: 'To-Do List', desc: 'Daftar tugas tambah, centang, hapus, salin', category: 'Productivity & Everyday Tools', icon: 'list-todo', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'alarm-clock', name: 'Alarm Clock', desc: 'Alarm jam target sesi browser dengan hitung mundur', category: 'Productivity & Everyday Tools', icon: 'alarm-clock', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'typing-speed-test', name: 'Typing Speed Test', desc: 'Ukur WPM, akurasi, dan kesalahan mengetik', category: 'Productivity & Everyday Tools', icon: 'keyboard', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'schedule-planner', name: 'Schedule Planner', desc: 'Susun jadwal kegiatan urut jam, salin hasilnya', category: 'Productivity & Everyday Tools', icon: 'calendar-range', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'password-strength-checker', name: 'Password Strength Checker', desc: 'Perkiraan skor dan entropi password, lokal', category: 'Security & Privacy Tools', icon: 'shield-check', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'password-generator', name: 'Password Generator', desc: 'Password acak crypto, panjang dan jenis diatur', category: 'Security & Privacy Tools', icon: 'key-round', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'hash-generator', name: 'Hash Generator', desc: 'Hash SHA-1/256/384/512 dari teks, lokal', category: 'Security & Privacy Tools', icon: 'hash', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'hash-checker', name: 'Hash Checker', desc: 'Cek teks cocok atau tidak dengan hash pembanding', category: 'Security & Privacy Tools', icon: 'file-check', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'random-token-generator', name: 'Random Token Generator', desc: 'Token acak crypto format hex atau base64url', category: 'Security & Privacy Tools', icon: 'ticket', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'quiz-generator', name: 'Quiz Generator', desc: 'Kuis acak dari soalmu sendiri, skor sesi', category: 'Education & Learning Tools', icon: 'circle-help', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'random-question-picker', name: 'Random Question Picker', desc: 'Pilih soal acak, opsi tanpa ulang', category: 'Education & Learning Tools', icon: 'shuffle', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'bibliography-generator', name: 'Bibliography Generator', desc: 'Daftar pustaka urut penulis, format sederhana', category: 'Education & Learning Tools', icon: 'book-open', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'text-diff-checker', name: 'Text Diff Checker', desc: 'Bandingkan dua teks per baris: sama, ditambah, dihapus', category: 'Text Tools', icon: 'git-compare-arrows', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'column-extractor', name: 'Column Extractor', desc: 'Ambil kolom pilihan dari CSV jadi CSV baru', category: 'Spreadsheet & Data Tools', icon: 'columns-3', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'row-filter', name: 'Row Filter', desc: 'Saring baris CSV dengan kondisi sederhana', category: 'Spreadsheet & Data Tools', icon: 'filter', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'text-to-csv', name: 'Text to CSV', desc: 'Teks berpemisah tab/pipa/titik koma jadi CSV', category: 'Spreadsheet & Data Tools', icon: 'file-spreadsheet', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'csv-column-merger', name: 'CSV Column Merger', desc: 'Gabung beberapa kolom CSV jadi satu kolom', category: 'Spreadsheet & Data Tools', icon: 'combine', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'csv-splitter', name: 'CSV Splitter', desc: 'Pisah CSV per jumlah baris jadi beberapa file', category: 'Spreadsheet & Data Tools', icon: 'scissors', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'random-data-generator', name: 'Random Data Generator', desc: 'Data dummy nama, email, angka, tanggal CSV/JSON', category: 'Spreadsheet & Data Tools', icon: 'dices', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'json-table-viewer', name: 'JSON Table Viewer', desc: 'Array objek JSON ditampilkan sebagai tabel', category: 'Spreadsheet & Data Tools', icon: 'table', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'sql-data-generator', name: 'SQL Data Generator', desc: 'CSV jadi INSERT SQL contoh, kutip ter-escape', category: 'Spreadsheet & Data Tools', icon: 'database', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'excel-formula-helper', name: 'Excel Formula Helper', desc: 'Pola SUM, AVERAGE, COUNTIF, VLOOKUP, IF', category: 'Spreadsheet & Data Tools', icon: 'sigma', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'data-statistics-calculator', name: 'Data Statistics Calculator', desc: 'Rata-rata, median, modus, deviasi standar data', category: 'Spreadsheet & Data Tools', icon: 'bar-chart-3', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'diff-checker', name: 'Diff Checker', desc: 'Bandingkan dua potongan kode per baris', category: 'Developer & Programming Tools', icon: 'git-compare', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'sql-query-builder', name: 'SQL Query Builder', desc: 'SELECT, INSERT, UPDATE, DELETE dari isian form', category: 'Developer & Programming Tools', icon: 'database', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'mock-json-generator', name: 'Mock JSON Generator', desc: 'JSON dummy dari daftar field dan tipe', category: 'Developer & Programming Tools', icon: 'file-json', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'habit-tracker', name: 'Habit Tracker', desc: 'Centang kebiasaan Senin-Minggu, lihat persennya', category: 'Productivity & Everyday Tools', icon: 'calendar-check', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'meeting-time-planner', name: 'Meeting Time Planner', desc: 'Irisan jam tersedia peserta beda zona waktu', category: 'Productivity & Everyday Tools', icon: 'users', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'clipboard-formatter', name: 'Clipboard Formatter', desc: 'Rapikan teks tempel atau dari clipboard', category: 'Productivity & Everyday Tools', icon: 'clipboard-paste', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true },
            { id: 'stopwatch-laps', name: 'Stopwatch Laps', desc: 'Stopwatch fokus lap, tercepat dan terlambat', category: 'Productivity & Everyday Tools', icon: 'timer', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'study-timer', name: 'Study Timer', desc: 'Sesi belajar dan istirahat bersiklus dengan bip', category: 'Education & Learning Tools', icon: 'book-open', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'unit-conversion-for-science', name: 'Unit Conversion for Science', desc: 'Konversi suhu, energi, tekanan, gaya, frekuensi', category: 'Education & Learning Tools', icon: 'flask-conical', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'image-to-base64', name: 'Image to Base64', desc: 'Ubah file gambar jadi data URL Base64 untuk HTML/CSS, lokal', category: 'Image Tools', icon: 'file-image', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'base64-to-image', name: 'Base64 to Image', desc: 'Tempel data URL/Base64, pratinjau dan unduh gambarnya, lokal', category: 'Image Tools', icon: 'image', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-border-generator', name: 'Image Border Generator', desc: 'Tambah bingkai warna + jarak putih ke gambar, unduh PNG', category: 'Image Tools', icon: 'frame', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-quality-analyzer', name: 'Image Quality Analyzer', desc: 'Dimensi, format, ukuran, rasio, dan indikator gambar, lokal', category: 'Image Tools', icon: 'gauge', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'social-media-image-resizer', name: 'Social Media Image Resizer', desc: 'Preset Instagram, YouTube, X, Facebook, LinkedIn + manual', category: 'Image Tools', icon: 'images', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-color-extractor', name: 'Image Color Extractor', desc: 'Ambil warna dominan/palet HEX dari gambar, lokal', category: 'Image Tools', icon: 'pipette', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'markdown-editor', name: 'Markdown Editor', desc: 'Tulis Markdown, pratinjau aman + HTML hasil, lokal', category: 'Developer & Programming Tools', icon: 'file-text', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'html-preview', name: 'HTML Preview', desc: 'Pratinjau HTML di sandbox tanpa script, lokal', category: 'Developer & Programming Tools', icon: 'code', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'css-gradient-generator', name: 'CSS Gradient Generator', desc: 'Blok CSS gradient lengkap dengan selector + fallback', category: 'Developer & Programming Tools', icon: 'rainbow', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'svg-optimizer', name: 'SVG Optimizer', desc: 'Hapus komentar/metadata/spasi SVG, unduh hasil, lokal', category: 'Developer & Programming Tools', icon: 'minimize-2', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'font-pairing-generator', name: 'Font Pairing Generator', desc: 'Pasangan font sistem/web-safe + contoh + CSS', category: 'Design & Creator Tools', icon: 'type', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'font-previewer', name: 'Font Previewer', desc: 'Pratinjau teks dengan font, ukuran, ketebalan + CSS', category: 'Design & Creator Tools', icon: 'case-sensitive', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'svg-icon-previewer', name: 'SVG Icon Previewer', desc: 'Pratinjau ikon SVG aman, atur ukuran + latar, unduh', category: 'Design & Creator Tools', icon: 'sparkles', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'meta-tag-analyzer', name: 'Meta Tag Analyzer', desc: 'Ekstrak title, description, OG, canonical dari HTML', category: 'Website & SEO Tools', icon: 'tags', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'html-sitemap-generator', name: 'HTML Sitemap Generator', desc: 'Daftar URL jadi halaman peta situs HTML, unduh', category: 'Website & SEO Tools', icon: 'layout-grid', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'serp-snippet-preview', name: 'SERP Snippet Preview', desc: 'Simulasi hasil pencarian + hitung karakter judul/deskripsi', category: 'Website & SEO Tools', icon: 'globe', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'flashcard-maker', name: 'Flashcard Maker', desc: 'Kartu tanya-jawab dibalik, diacak, skor tahu/belum', category: 'Education & Learning Tools', icon: 'layers', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'equation-solver', name: 'Equation Solver', desc: 'Selesaikan persamaan linear + kuadrat dengan langkah', category: 'Education & Learning Tools', icon: 'sigma', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'periodic-table', name: 'Periodic Table', desc: '118 unsur lokal: cari, filter golongan, detail', category: 'Education & Learning Tools', icon: 'flask-conical', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'vocabulary-trainer', name: 'Vocabulary Trainer', desc: 'Latihan kosakata kuis pilihan ganda + skor sesi', category: 'Education & Learning Tools', icon: 'book-open', bg: 'bg-lime-50 border-lime-100', color: 'text-lime-600', popular: true },
            { id: 'image-watermark', name: 'Image Watermark', desc: 'Tambah watermark teks posisi/ukuran/transparansi, unduh PNG', category: 'Image Tools', icon: 'stamp', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-metadata-viewer', name: 'Image Metadata Viewer', desc: 'Lihat dimensi, format, rasio, dan ukuran file gambar, lokal', category: 'Image Tools', icon: 'info', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'exif-viewer', name: 'EXIF Viewer', desc: 'Baca EXIF foto JPEG: kamera, waktu, lokasi GPS ditandai sensitif', category: 'Image Tools', icon: 'camera', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'exif-cleaner', name: 'EXIF Cleaner', desc: 'Hapus metadata/EXIF gambar lewat encode ulang Canvas, lokal', category: 'Image Tools', icon: 'shield-check', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-blur-tool', name: 'Image Blur Tool', desc: 'Buramkan seluruh gambar dengan slider, unduh PNG', category: 'Image Tools', icon: 'droplets', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-pixelator', name: 'Image Pixelator', desc: 'Buat gambar kotak-kotak besar, samarkan wajah/plat, unduh PNG', category: 'Image Tools', icon: 'grid-3x3', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'favicon-generator', name: 'Favicon Generator', desc: 'Favicon PNG 16/32/48/180 dari teks atau gambar, lokal', category: 'Image Tools', icon: 'star', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'palette-extractor', name: 'Palette Extractor', desc: 'Palet warna dominan dari gambar + CSS variables, salin HEX', category: 'Image Tools', icon: 'swatch-book', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'pdf-rotator', name: 'PDF Rotator', desc: 'Putar halaman PDF pilihan/semua 90/180/270 derajat, lokal', category: 'PDF & Document Tools', icon: 'rotate-cw', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'pdf-watermark', name: 'PDF Watermark', desc: 'Tambah watermark teks ke semua halaman PDF, lokal', category: 'PDF & Document Tools', icon: 'stamp', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'pdf-page-number', name: 'PDF Page Number', desc: 'Tambah nomor halaman PDF posisi/format/mulai bebas, lokal', category: 'PDF & Document Tools', icon: 'list-ordered', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'pdf-metadata-editor', name: 'PDF Metadata Editor', desc: 'Lihat + ubah title/author/subject/keywords PDF, lokal', category: 'PDF & Document Tools', icon: 'file-pen', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'file-checksum-generator', name: 'File Checksum Generator', desc: 'Checksum SHA-256/512 file apa pun, lokal Web Crypto', category: 'Security & Privacy Tools', icon: 'fingerprint', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'file-checksum-verifier', name: 'File Checksum Verifier', desc: 'Cocokkan file dengan hash SHA-256/512 pembanding, lokal', category: 'Security & Privacy Tools', icon: 'badge-check', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'text-encryptor', name: 'Text Encryptor', desc: 'Enkripsi teks AES-GCM dengan password, lokal Web Crypto', category: 'Security & Privacy Tools', icon: 'lock', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'text-decryptor', name: 'Text Decryptor', desc: 'Buka teks terenkripsi AES-GCM dengan password, lokal', category: 'Security & Privacy Tools', icon: 'lock-open', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'og-image-generator', name: 'OG Image Generator', desc: 'Gambar Open Graph 1200×630 judul/deskripsi/warna, unduh PNG', category: 'Design & Creator Tools', icon: 'image', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'meme-generator', name: 'Meme Generator', desc: 'Meme gambar + teks atas/bawah gaya klasik, unduh PNG', category: 'Design & Creator Tools', icon: 'laugh', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'thumbnail-maker', name: 'Thumbnail Maker', desc: 'Thumbnail YouTube 1280×720 teks/gambar/warna, unduh PNG', category: 'Design & Creator Tools', icon: 'youtube', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'barcode-generator', name: 'Barcode Generator', desc: 'Barcode Code 128 dari teks ASCII, checksum benar, unduh PNG', category: 'QR Code & Barcode Tools', icon: 'barcode', bg: 'bg-slate-100 border-slate-200', color: 'text-slate-700', popular: true },
            { id: 'image-rotator', name: 'Image Rotator', desc: 'Putar gambar 90/180/270 atau sudut bebas, lokal', category: 'Image Tools', icon: 'rotate-cw', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-flipper', name: 'Image Flipper', desc: 'Flip gambar horizontal/vertikal seperti cermin, lokal', category: 'Image Tools', icon: 'flip-horizontal-2', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'image-collage-maker', name: 'Image Collage Maker', desc: 'Kolase grid 2-9 gambar jadi satu PNG, lokal', category: 'Image Tools', icon: 'layout-grid', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'qr-code-customizer', name: 'QR Code Customizer', desc: 'QR warna/ukuran/logo teks sendiri, kontras dicek', category: 'QR Code & Barcode Tools', icon: 'qr-code', bg: 'bg-slate-100 border-slate-200', color: 'text-slate-700', popular: true },
            { id: 'qr-code-batch-generator', name: 'QR Code Batch Generator', desc: 'Banyak QR sekaligus dari daftar baris, unduh PNG per item', category: 'QR Code & Barcode Tools', icon: 'layers', bg: 'bg-slate-100 border-slate-200', color: 'text-slate-700', popular: true },
            { id: 'excel-to-csv', name: 'Excel to CSV', desc: 'Ubah sheet pertama .xlsx jadi CSV, lokal tanpa unggah', category: 'Spreadsheet & Data Tools', icon: 'file-spreadsheet', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'csv-to-excel', name: 'CSV to Excel', desc: 'Ubah CSV jadi file .xlsx asli untuk Excel, lokal', category: 'Spreadsheet & Data Tools', icon: 'table', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'metadata-inspector', name: 'Metadata Inspector', desc: 'Periksa jenis/ukuran/metadata file, GPS ditandai sensitif', category: 'Security & Privacy Tools', icon: 'scan-search', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'text-to-speech', name: 'Text to Speech', desc: 'Bacakan teks dengan suara browser, atur kecepatan/nada', category: 'Audio Tools', icon: 'volume-2', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'voice-recorder', name: 'Voice Recorder', desc: 'Rekam suara dari mikrofon, putar + unduh, tidak disimpan otomatis', category: 'Audio Tools', icon: 'mic', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-waveform-generator', name: 'Audio Waveform Generator', desc: 'Gambar gelombang audio jadi PNG, decode lokal', category: 'Audio Tools', icon: 'audio-waveform', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-bitrate-checker', name: 'Audio Bitrate Checker', desc: 'Perkiraan bitrate audio dari ukuran + durasi, lokal', category: 'Audio Tools', icon: 'gauge', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-metadata-editor', name: 'Audio Metadata Editor', desc: 'Lihat + ubah judul/artis MP3 (ID3), lokal', category: 'Audio Tools', icon: 'music', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'subtitle-editor', name: 'Subtitle Editor', desc: 'Edit + rapikan subtitle SRT, geser waktu, unduh SRT', category: 'Video & GIF Tools', icon: 'captions', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'srt-to-vtt', name: 'SRT to VTT', desc: 'Konversi subtitle SRT ke WebVTT persis, lokal', category: 'Video & GIF Tools', icon: 'subtitles', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'video-metadata-viewer', name: 'Video Metadata Viewer', desc: 'Durasi/dimensi/format video, dibaca lokal', category: 'Video & GIF Tools', icon: 'clapperboard', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'video-thumbnail-extractor', name: 'Video Thumbnail Extractor', desc: 'Ambil frame video di waktu pilihan jadi PNG, lokal', category: 'Video & GIF Tools', icon: 'image', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'video-frame-extractor', name: 'Video Frame Extractor', desc: 'Ambil beberapa frame video rentang waktu, unduh PNG', category: 'Video & GIF Tools', icon: 'film', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'pdf-signature', name: 'PDF Signature', desc: 'Tempel tanda tangan gambar/teks ke halaman PDF, lokal', category: 'PDF & Document Tools', icon: 'pen-line', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'document-viewer', name: 'Document Viewer', desc: 'Pratinjau PDF/gambar/teks lokal di browser', category: 'PDF & Document Tools', icon: 'file-search', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'barcode-scanner', name: 'Barcode Scanner', desc: 'Pindai barcode dari gambar, lokal di perangkat', category: 'QR Code & Barcode Tools', icon: 'scan-barcode', bg: 'bg-slate-100 border-slate-200', color: 'text-slate-700', popular: true },
            { id: 'pdf-password-protector', name: 'PDF Password Protector', desc: 'Beri password untuk membuka PDF, enkripsi lokal', category: 'PDF & Document Tools', icon: 'lock', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'pdf-password-remover', name: 'PDF Password Remover', desc: 'Buka proteksi PDF dengan password yang benar, lokal', category: 'PDF & Document Tools', icon: 'lock-open', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'audio-volume-changer', name: 'Audio Volume Changer', desc: 'Ubah volume audio, hasil WAV lokal', category: 'Audio Tools', icon: 'volume-2', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-fade-generator', name: 'Audio Fade Generator', desc: 'Fade in/out audio, hasil WAV lokal', category: 'Audio Tools', icon: 'audio-waveform', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'screen-recorder', name: 'Screen Recorder', desc: 'Rekam layar, putar + unduh, tidak disimpan otomatis', category: 'Video & GIF Tools', icon: 'monitor', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'webcam-recorder', name: 'Webcam Recorder', desc: 'Rekam webcam, putar + unduh, tidak disimpan otomatis', category: 'Video & GIF Tools', icon: 'webcam', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'pdf-compressor', name: 'PDF Compressor', desc: 'Kecilkan PDF, ukuran sebelum/sesudah jujur, lokal', category: 'PDF & Document Tools', icon: 'minimize-2', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'word-to-pdf', name: 'Word to PDF', desc: 'Ubah .docx jadi PDF: gambar, tabel, warna ikut, lokal', badge: 'Local Processing — Heavy', category: 'PDF & Document Tools', icon: 'file-text', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'excel-to-pdf', name: 'Excel to PDF', desc: 'Ubah sheet pertama .xlsx jadi tabel PDF, lokal', category: 'PDF & Document Tools', icon: 'file-spreadsheet', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'audio-trimmer', name: 'Audio Trimmer', desc: 'Potong rentang waktu audio, hasil WAV lokal', category: 'Audio Tools', icon: 'scissors', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-merger', name: 'Audio Merger', desc: 'Gabung beberapa audio berurutan, hasil WAV lokal', category: 'Audio Tools', icon: 'combine', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-speed-changer', name: 'Audio Speed Changer', desc: 'Ubah kecepatan audio, hasil WAV lokal', category: 'Audio Tools', icon: 'gauge', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-pitch-changer', name: 'Audio Pitch Changer', desc: 'Ubah nada audio per semitone, hasil WAV lokal', category: 'Audio Tools', icon: 'music', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-silence-remover', name: 'Audio Silence Remover', desc: 'Buang bagian hening audio, hasil WAV lokal', category: 'Audio Tools', icon: 'volume-x', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-equalizer', name: 'Audio Equalizer', desc: 'Atur bass, tengah, treble audio, hasil WAV lokal', category: 'Audio Tools', icon: 'sliders-horizontal', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'audio-channel-converter', name: 'Audio Channel Converter', desc: 'Ubah audio mono/stereo, hasil WAV lokal', category: 'Audio Tools', icon: 'audio-lines', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'video-to-gif', name: 'Video to GIF', desc: 'Ubah potongan video pendek jadi GIF, lokal', category: 'Video & GIF Tools', icon: 'film', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'gif-to-video', name: 'GIF to Video', desc: 'Ubah GIF jadi video WebM, lokal', category: 'Video & GIF Tools', icon: 'clapperboard', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'video-cropper', name: 'Video Cropper', desc: 'Potong area video, hasil WebM lokal', category: 'Video & GIF Tools', icon: 'crop', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'pdf-redact', name: 'PDF Redact', desc: 'Hapus isi sensitif PDF secara sejati, gambar kotak di halaman', category: 'PDF & Document Tools', icon: 'eraser', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-protect-aes256', name: 'PDF Protect AES-256 + Unlock', desc: 'Password AES-256 modern untuk PDF, atau buka proteksinya', category: 'PDF & Document Tools', icon: 'shield', bg: 'bg-slate-100 border-slate-200', color: 'text-slate-700', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-repair', name: 'PDF Repair', desc: 'Perbaiki PDF rusak/terpotong agar bisa dibuka lagi', category: 'PDF & Document Tools', icon: 'wrench', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-compare', name: 'PDF Compare', desc: 'Bandingkan dua PDF: beda teks, visual, dan gambar diff', category: 'PDF & Document Tools', icon: 'git-compare', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pptx-to-pdf', name: 'PowerPoint to PDF', desc: 'Ubah presentasi .pptx jadi PDF, font lokal tertanam', category: 'PDF & Document Tools', icon: 'presentation', bg: 'bg-orange-50 border-orange-100', color: 'text-orange-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-to-word', name: 'PDF to Word', desc: 'Ubah PDF jadi dokumen Word .docx yang bisa diedit, lokal', category: 'PDF & Document Tools', icon: 'file-text', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-to-excel', name: 'PDF to Excel', desc: 'Ekstrak tabel PDF jadi spreadsheet .xlsx, pratinjau dulu', category: 'PDF & Document Tools', icon: 'file-spreadsheet', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-to-powerpoint', name: 'PDF to PowerPoint', desc: 'Ubah tiap halaman PDF jadi slide .pptx, lokal', category: 'PDF & Document Tools', icon: 'presentation', bg: 'bg-orange-50 border-orange-100', color: 'text-orange-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-to-pdfa', name: 'PDF to PDF/A', desc: 'Ubah PDF jadi PDF/A-2b untuk arsip jangka panjang', category: 'PDF & Document Tools', icon: 'archive', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'edit-pdf', name: 'Edit PDF', desc: 'Tambah teks, gambar, bentuk, coretan di halaman PDF', category: 'PDF & Document Tools', icon: 'square-pen', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-cropper', name: 'PDF Cropper', desc: 'Potong tampilan halaman PDF, pratinjau + seret area', category: 'PDF & Document Tools', icon: 'crop', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true },
            { id: 'pdf-forms-filler', name: 'PDF Forms Filler', desc: 'Isi field formulir AcroForm PDF, flatten opsional', category: 'PDF & Document Tools', icon: 'clipboard-check', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'scan-to-pdf', name: 'Scan to PDF', desc: 'Foto kamera/gambar halaman jadi satu PDF, lokal', category: 'PDF & Document Tools', icon: 'camera', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true },
            { id: 'html-to-pdf', name: 'HTML to PDF', desc: 'HTML jadi PDF layout sederhana, script tidak dijalankan', category: 'PDF & Document Tools', icon: 'code', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true },
            { id: 'pdf-to-markdown', name: 'PDF to Markdown', desc: 'Ubah PDF jadi Markdown .md, heading + tabel GFM', category: 'PDF & Document Tools', icon: 'file-text', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true },
            { id: 'gif-compressor', name: 'GIF Compressor', desc: 'Kecilkan GIF: dimensi, warna, dan frame', category: 'Video & GIF Tools', icon: 'minimize-2', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true },
            { id: 'gif-maker', name: 'GIF Maker', desc: 'Gambar berurutan jadi GIF animasi, lokal', category: 'Video & GIF Tools', icon: 'images', bg: 'bg-fuchsia-50 border-fuchsia-100', color: 'text-fuchsia-600', popular: true },
            { id: 'audio-joiner', name: 'Audio Joiner', desc: 'Sambung potongan audio dengan jeda, hasil WAV', category: 'Audio Tools', icon: 'audio-lines', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true },
            { id: 'website-color-extractor', name: 'Website Color Extractor', desc: 'Warna dominan dari HTML/screenshot yang kamu berikan', category: 'Website & SEO Tools', icon: 'palette', bg: 'bg-orange-50 border-orange-100', color: 'text-orange-600', popular: true },
            { id: 'text-summarizer', name: 'Text Summarizer', desc: 'Ringkas teks extractive lokal, bukan AI generatif', category: 'Text Tools', icon: 'align-left', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true },
            { id: 'audio-converter', name: 'Audio Converter', desc: 'Ubah format audio: WAV 8/16/24-bit atau terkompresi browser', category: 'Audio Tools', icon: 'repeat', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'audio-compressor', name: 'Audio Compressor', desc: 'Kecilkan audio: sample rate, kanal, bit depth', category: 'Audio Tools', icon: 'minimize-2', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-converter', name: 'Video Converter', desc: 'Ubah format video WebM/MP4 sesuai dukungan browser', category: 'Video & GIF Tools', icon: 'repeat', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-compressor', name: 'Video Compressor', desc: 'Kecilkan video: resolusi, FPS, dan bitrate', category: 'Video & GIF Tools', icon: 'minimize-2', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-trimmer', name: 'Video Trimmer', desc: 'Potong rentang waktu video, pratinjau dulu', category: 'Video & GIF Tools', icon: 'scissors', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-merger', name: 'Video Merger', desc: 'Gabung 2–10 video berurutan, urutan bisa diatur', category: 'Video & GIF Tools', icon: 'combine', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-to-mp3', name: 'Video to MP3', desc: 'Ekstrak audio dari video, format nyata WAV/terkompresi', category: 'Video & GIF Tools', icon: 'music', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-rotator', name: 'Video Rotator', desc: 'Putar video 90/180/270 derajat, lokal', category: 'Video & GIF Tools', icon: 'rotate-cw', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-resizer', name: 'Video Resizer', desc: 'Ubah lebar/tinggi video, aspek dijaga atau persis', category: 'Video & GIF Tools', icon: 'expand', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-speed-changer', name: 'Video Speed Changer', desc: 'Percepat/perlambat video 0,25–4×, lokal', category: 'Video & GIF Tools', icon: 'gauge', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'background-remover', name: 'Background Remover', desc: 'Hapus latar polos jadi PNG transparan, tanpa AI', category: 'Image Tools', icon: 'eraser', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'pdf-ocr', name: 'PDF OCR', desc: 'Baca teks scan PDF Indonesia/Inggris, lokal', category: 'PDF & Document Tools', icon: 'scan-text', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'video-muter', name: 'Video Muter', desc: 'Hapus suara video, hasil WebM/MP4 sesuai browser', category: 'Video & GIF Tools', icon: 'volume-x', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, badge: 'Local Processing — Heavy' },
            { id: 'currency-converter', name: 'Currency Converter', desc: 'Konversi mata uang kurs referensi ECB, online', category: 'Unggulan', icon: 'banknote', bg: 'bg-emerald-50 border-emerald-100', color: 'text-emerald-600', popular: true, online: true },
            { id: 'website-screenshot', name: 'Website Screenshot', desc: 'Screenshot halaman website publik, online', category: 'Unggulan', icon: 'camera', bg: 'bg-sky-50 border-sky-100', color: 'text-sky-600', popular: true, online: true },
            { id: 'http-header-checker', name: 'HTTP Header Checker', desc: 'Lihat status, redirect, dan header respons URL', category: 'Unggulan', icon: 'list-tree', bg: 'bg-violet-50 border-violet-100', color: 'text-violet-600', popular: true, online: true },
            { id: 'favicon-checker', name: 'Favicon Checker', desc: 'Cek ikon situs yang benar-benar terpasang', category: 'Unggulan', icon: 'image', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, online: true },
            { id: 'dns-record-lookup', name: 'DNS Record Lookup', desc: 'Record A, AAAA, MX, TXT, NS, dll via DNS publik', category: 'Unggulan', icon: 'network', bg: 'bg-cyan-50 border-cyan-100', color: 'text-cyan-600', popular: true, online: true },
            { id: 'ssl-certificate-checker', name: 'SSL Certificate Checker', desc: 'Penerbit, masa berlaku, dan nama sertifikat HTTPS', category: 'Unggulan', icon: 'lock', bg: 'bg-teal-50 border-teal-100', color: 'text-teal-600', popular: true, online: true },
            { id: 'url-safety-checker', name: 'URL Safety Checker', desc: 'Pemeriksaan tanda bahaya URL, bukan jaminan aman', category: 'Unggulan', icon: 'shield-alert', bg: 'bg-rose-50 border-rose-100', color: 'text-rose-600', popular: true, online: true },
            { id: 'word-definition-lookup', name: 'Word Definition Lookup', desc: 'Arti kata bahasa Inggris dari kamus publik online', category: 'Unggulan', icon: 'book-open', bg: 'bg-indigo-50 border-indigo-100', color: 'text-indigo-600', popular: true, online: true },
            { id: 'mp4-downloader', name: 'MP4 Downloader', desc: 'Unduh video publik pilihan resolusi s.d. kualitas terbaik, online', category: 'Unggulan', icon: 'clapperboard', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, online: true },
            { id: 'mp3-downloader', name: 'MP3 Downloader', desc: 'Unduh audio publik jadi MP3 pilihan bitrate, online', category: 'Unggulan', icon: 'music', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, online: true },
            { id: 'playlist-downloader', name: 'Playlist Downloader', desc: 'Unduh playlist publik sekaligus jadi ZIP, online', category: 'Unggulan', icon: 'list-music', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, online: true },
            { id: 'channel-downloader', name: 'Channel Downloader', desc: 'Unduh video terbaru kanal publik jadi ZIP, online', category: 'Unggulan', icon: 'youtube', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, online: true },
            { id: 'subtitle-extractor', name: 'Subtitle Extractor', desc: 'Ambil subtitle video publik jadi SRT, online', category: 'Unggulan', icon: 'captions', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, online: true },
            { id: 'metadata-extractor', name: 'Metadata Extractor', desc: 'Judul, durasi, resolusi, dan subtitle media publik, online', category: 'Unggulan', icon: 'file-search', bg: 'bg-amber-50 border-amber-100', color: 'text-amber-600', popular: true, online: true }
        ];

        // Revisi 1: label batasan + Online. Tool yang punya batasan
        // nyata (ukuran/format/dukungan browser) diberi penanda
        // "Ada batasan" di samping label Local; Kelompok 23 tool
        // online:true berlabel "Online Required" jelas.
        const TOOL_LIMITS_BY_CATEGORY = {
            'PDF & Document Tools': 'Maks 30 MB / 500 halaman',
            'Image Tools': 'Maks 20 MB / 50 megapiksel',
            'Spreadsheet & Data Tools': 'Maks 10 MB / 20.000 baris',
            'Audio Tools': 'Ada batas ukuran/durasi file',
            'Video & GIF Tools': 'Ada batas ukuran/durasi file'
        };
        const TOOL_LIMITS = {
            'pdf-merger': 'Maks 20 file / 1.000 halaman',
            'image-to-pdf': 'Maks 50 gambar',
            'pdf-to-image': 'Maks 100 halaman sekali render',
            'pdf-page-organizer': 'Maks 30 MB / 500 halaman, thumbnail 100 pertama',
            'pdf-redact': 'Maks 10 MiB / 100 halaman / 30 detik',
            'pdf-protect-aes256': 'Maks 10 MiB / 100 halaman / 30 detik',
            'pdf-repair': 'Maks 10 MiB / 100 halaman / 30 detik',
            'pdf-compare': 'Maks 10 MiB / 100 halaman / 30 detik',
            'pptx-to-pdf': 'Maks 10 MiB / 30 detik, font pengganti',
            'pdf-to-word': 'Maks 10 MiB / 100 halaman, layout bisa bergeser',
            'pdf-to-excel': 'Tabel kompleks/scan bisa gagal, tanpa OCR',
            'pdf-to-powerpoint': 'Maks 10 MiB / 100 slide, teks transparan di atas gambar',
            'pdf-to-pdfa': 'PDF/A-2b, belum tervalidasi veraPDF',
            'edit-pdf': 'Tambah elemen saja, bukan edit paragraf asli',
            'pdf-cropper': 'Crop menyembunyikan, bukan menghapus isi',
            'pdf-forms-filler': 'AcroForm saja, XFA tidak didukung',
            'scan-to-pdf': 'Maks 50 halaman, bukan OCR',
            'html-to-pdf': 'Layout sederhana, CSS tidak ikut',
            'pdf-to-markdown': 'Maks 10 MiB / 100 halaman, scan jadi gambar data-URI',
            'gif-compressor': 'Butuh ImageDecoder, maks 640×640 / 200 frame',
            'gif-maker': 'Maks 50 gambar, palet 256 warna',
            'audio-joiner': 'Hasil WAV, total maks 10 menit',
            'website-color-extractor': 'Dari filemu sendiri, bukan fetch URL',
            'text-summarizer': 'Extractive lokal, bukan AI generatif',
            'audio-converter': 'Maks 50 MB / 10 menit, tanpa MP3',
            'audio-compressor': 'Hasil WAV, bisa membesar dari MP3',
            'video-converter': 'Maks 120 detik, realtime, format ikut browser',
            'video-compressor': 'Maks 120 detik, realtime, hasil bisa tidak lebih kecil',
            'video-trimmer': 'Rentang maks 120 detik, realtime',
            'video-merger': '2–10 video, total maks 120 detik, realtime',
            'video-to-mp3': 'Hasil WAV/terkompresi, bukan MP3 asli',
            'video-rotator': 'Maks 120 detik, realtime, direkam ulang',
            'video-resizer': 'Maks 120 detik, realtime, direkam ulang',
            'video-speed-changer': '0,25–4×, nada ikut berubah, realtime',
            'background-remover': 'Tanpa AI, terbaik latar polos/seragam',
            'pdf-ocr': 'Maks 20 halaman, unduh model lokal ±4,7–6,7 MB sekali jalan',
            'video-muter': 'Maks 120 detik, realtime, direkam ulang',
            'currency-converter': 'Kurs referensi harian ECB, bukan kurs transaksi',
            'website-screenshot': 'Viewport saja, kuota gratis provider terbatas',
            'http-header-checker': 'Port 80/443, maks 5 redirect, butuh server Toolsku',
            'favicon-checker': 'Maks 8 kandidat ikon, butuh server Toolsku',
            'dns-record-lookup': 'Hasil resolver Cloudflare, bisa beda karena cache',
            'ssl-certificate-checker': 'Butuh server Toolsku, fallback data CT berlabel',
            'url-safety-checker': 'Pemeriksaan terbatas, bukan jaminan aman',
            'word-definition-lookup': 'Bahasa Inggris saja',
            'mp4-downloader': 'Vercel maks 15 menit / 200 MB, online yt-dlp',
            'mp3-downloader': 'Maks 15 menit / 100 MB, online yt-dlp',
            'playlist-downloader': 'Vercel maks 5 item, online yt-dlp',
            'channel-downloader': 'Vercel maks 5 video terbaru, online yt-dlp',
            'subtitle-extractor': 'Hanya bila subtitle tersedia di sumber',
            'metadata-extractor': 'Metadata publik saja, tanpa login',
            'word-to-pdf': 'Maks 10 MiB / 30 detik, font pengganti',
            'excel-to-pdf': 'Sheet pertama, maks 2.000 baris × 12 kolom',
            'pdf-password-protector': 'Enkripsi RC4-128 lama',
            'pdf-compressor': 'Hasil bisa tidak lebih kecil',
            'document-viewer': 'Ada batas ukuran file',
            'image-to-base64': 'Maks 5 MB',
            'exif-viewer': 'JPEG saja, GPS sensitif',
            'exif-cleaner': 'Metadata dihapus, encode ulang',
            'image-quality-analyzer': 'Indikator, bukan nilai mutlak',
            'social-media-image-resizer': 'Preset bisa berubah',
            'excel-to-csv': 'Sheet pertama saja',
            'csv-to-excel': 'Tanpa gaya sel',
            'qr-scanner': 'Dari gambar, bukan kamera',
            'barcode-scanner': 'Butuh BarcodeDetector browser',
            'barcode-generator': 'Code 128 subset B (ASCII)',
            'jwt-decoder': 'Tanpa verifikasi tanda tangan',
            'regex-tester': 'Pola/teks dibatasi',
            'code-minifier': 'Hasil sederhana, periksa lagi',
            'javascript-formatter': 'Formatter indentasi sederhana',
            'html-preview': 'Sandbox, script tidak jalan',
            'svg-optimizer': 'Optimizer sederhana',
            'font-previewer': 'Font dari perangkat',
            'font-pairing-generator': 'Font dari perangkat',
            'serp-snippet-preview': 'Simulasi tampilan Google',
            'alarm-clock': 'Tab harus tetap terbuka',
            'clipboard-formatter': 'Izin clipboard browser',
            'meeting-time-planner': 'Offset UTC tetap, tanpa DST',
            'password-strength-checker': 'Perkiraan, bukan jaminan aman',
            'hash-generator': 'Butuh konteks aman (HTTPS/localhost)',
            'file-checksum-generator': 'Maks 50 MB',
            'file-checksum-verifier': 'Maks 50 MB',
            'text-encryptor': 'Lupa password tidak bisa dipulihkan',
            'text-decryptor': 'Lupa password tidak bisa dipulihkan',
            'metadata-inspector': 'Pembacaan metadata dasar',
            'citation-generator': 'Format APA sederhana',
            'bibliography-generator': 'Format sederhana',
            'tax-calculator': 'Tarif manual, bukan tarif resmi',
            'loan-calculator': 'Perkiraan, bukan penawaran',
            'text-to-speech': 'Suara dari browser/perangkat',
            'voice-recorder': 'Maks 5 menit, izin mikrofon',
            'screen-recorder': 'Maks 5 menit, izin berbagi layar',
            'webcam-recorder': 'Maks 5 menit, izin kamera',
            'audio-metadata-editor': 'MP3, judul/artis saja',
            'audio-bitrate-checker': 'Bitrate perkiraan',
            'video-to-gif': 'Maks 10 detik / 100 frame',
            'gif-to-video': 'Butuh ImageDecoder (Chrome/Edge)',
            'video-cropper': 'Maks 60 detik, hasil WebM',
            'audio-speed-changer': 'Nada ikut berubah, hasil WAV',
            'audio-pitch-changer': 'Durasi ikut berubah, hasil WAV'
        };
        allTools.forEach(tool => {
            tool.limit = TOOL_LIMITS[tool.id] || TOOL_LIMITS_BY_CATEGORY[tool.category] || '';
        });
        // Label kartu/detail: Local (atau Online bila online:true)
        // + penanda batasan bila tool.limit terisi.
        function toolBadgesHtml(tool, marginClass) {
            const utama = tool.online
                ? '<span class="inline-block ' + marginClass + ' text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Online Required</span>'
                : '<span class="inline-block ' + marginClass + ' text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">' + (tool.badge || 'Local') + '</span>';
            const batas = tool.limit
                ? ' <span title="' + tool.limit + '" class="inline-block ' + marginClass + ' text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Ada batasan: ' + tool.limit + '</span>'
                : '';
            return utama + batas;
        }

        const searchCategories = [
            { id: 'Semua', label: 'Semua', icon: 'layout-grid' },
            { id: 'Unggulan', label: 'Unggulan', icon: 'star' },
            { id: 'Text Tools', label: 'Text Tools', icon: 'type' },
            { id: 'Developer & Programming Tools', label: 'Developer', icon: 'code' },
            { id: 'QR Code & Barcode Tools', label: 'QR & Barcode', icon: 'qr-code' },
            { id: 'Design & Creator Tools', label: 'Design', icon: 'palette' },
            { id: 'Calculator & Unit Converter', label: 'Calculator', icon: 'calculator' },
            { id: 'Productivity & Everyday Tools', label: 'Productivity', icon: 'timer' },
            { id: 'Image Tools', label: 'Image', icon: 'image' },
            { id: 'PDF & Document Tools', label: 'PDF', icon: 'file-text' },
            { id: 'Spreadsheet & Data Tools', label: 'Data', icon: 'database' },
            { id: 'Education & Learning Tools', label: 'Education', icon: 'graduation-cap' },
            { id: 'Website & SEO Tools', label: 'Website & SEO', icon: 'globe' },
            { id: 'Security & Privacy Tools', label: 'Security', icon: 'shield' },
            { id: 'Audio Tools', label: 'Audio', icon: 'volume-2' },
            { id: 'Video & GIF Tools', label: 'Video', icon: 'film' }
        ];

        let activeSearchCategory = 'Semua';

        // 1. Render Kartu Tools Populer di Halaman Home
        function renderTools() {
            const grid = document.getElementById('tools-grid');
            const countBadge = document.getElementById('tools-count-badge');
            if (countBadge) countBadge.textContent = `${allTools.length} Utilitas`;
            const popularList = allTools.filter(t => t.popular).slice(0, 8);
            const homeCats = document.getElementById('home-categories');
            if (homeCats) homeCats.innerHTML = searchCategories.slice(1).map(cat => `<button type="button" onclick="selectSearchCategory('${cat.id}');switchTab('search')" class="px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-900 hover:text-white transition">${cat.label} <span class="opacity-60">${allTools.filter(t => t.category === cat.id).length}</span></button>`).join('');
            grid.innerHTML = popularList.map(tool => `
                <button onclick="openTool('${tool.id}')" class="tool-card rounded-3xl p-4 text-left flex flex-col justify-between min-h-[124px] group">
                    <div class="flex items-start justify-between">
                        <div class="w-10 h-10 rounded-2xl ${tool.bg} border flex items-center justify-center ${tool.color} group-hover:scale-105 transition-transform duration-300">
                            <i data-lucide="${tool.icon}" class="w-5 h-5"></i>
                        </div>
                        <i data-lucide="arrow-up-right" class="w-4 h-4 text-slate-300 group-hover:text-sky-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"></i>
                    </div>
                    <div class="mt-4">
                        <h3 class="text-sm font-semibold text-slate-800 group-hover:text-slate-950 leading-snug">${tool.name}</h3>
                        <p class="text-[11px] text-slate-500 mt-0.5 line-clamp-1">${tool.desc}</p>
                        ${toolBadgesHtml(tool, 'mt-2')}
                    </div>
                </button>
            `).join('');
            if (window.lucide) lucide.createIcons();
            attachMotionInteractions();

            if (typeof gsap !== 'undefined') {
                gsap.from('#tools-grid .tool-card', {
                    y: 16,
                    opacity: 0,
                    duration: 0.55,
                    stagger: 0.055,
                    delay: 0.18,
                    ease: 'power2.out',
                    clearProps: 'transform'
                });
            }
        }

        // 1B. Render Sidebar Kategori (Kiri) & Hasil Filter Tools (Kanan)
        function renderCategorySidebar() {
            const sidebar = document.getElementById('category-sidebar');
            if (!sidebar) return;

            sidebar.innerHTML = searchCategories.map(cat => {
                const count = cat.id === 'Semua'
                    ? allTools.length
                    : allTools.filter(t => t.category === cat.id).length;
                const isActive = activeSearchCategory === cat.id;

                return `
                    <button 
                        onclick="selectSearchCategory('${cat.id}')" 
                        class="shrink-0 lg:w-full flex items-center justify-between gap-2 px-3.5 py-2.5 lg:py-3 rounded-full lg:rounded-2xl text-left text-xs sm:text-sm transition ${
                            isActive 
                                ? 'bg-slate-900 text-white font-semibold shadow-2xs' 
                                : 'text-slate-600 hover:bg-slate-100 font-medium'
                        }"
                    >
                        <span class="flex items-center gap-2 truncate">
                            <i data-lucide="${cat.icon}" class="w-3.5 h-3.5 shrink-0 ${isActive ? 'text-sky-300' : 'text-slate-400'}"></i>
                            <span class="truncate">${cat.label}</span>
                        </span>
                        <span class="text-[10px] px-1.5 py-0.5 rounded-full ${
                            isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'
                        }">${count}</span>
                    </button>
                `;
            }).join('');
            if (window.lucide) lucide.createIcons();
        }

        function selectSearchCategory(categoryId) {
            activeSearchCategory = categoryId;
            renderCategorySidebar();
            filterSearchPage();
        }

        function clearSearchInput() {
            const input = document.getElementById('page-search-input');
            if (input) {
                input.value = '';
                input.focus();
            }
            filterSearchPage();
        }

        function filterSearchPage() {
            const input = document.getElementById('page-search-input');
            const clearBtn = document.getElementById('clear-search-btn');
            const listContainer = document.getElementById('search-tools-list');
            const countBadge = document.getElementById('search-count-badge');
            if (!listContainer) return;

            const query = (input ? input.value : '').toLowerCase().trim();
            if (clearBtn) {
                clearBtn.classList.toggle('hidden', query.length === 0);
            }
            if (allTools.length === 0) {
                if (countBadge) countBadge.textContent = '0 Tools';
                listContainer.innerHTML = '';
                return;
            }

            const filtered = allTools.filter(tool => {
                const matchCat = activeSearchCategory === 'Semua' || tool.category === activeSearchCategory;
                const matchQuery = !query || tool.name.toLowerCase().includes(query) || tool.desc.toLowerCase().includes(query) || tool.category.toLowerCase().includes(query);
                return matchCat && matchQuery;
            });

            if (countBadge) countBadge.textContent = `${filtered.length} Tools`;
            const sub = document.getElementById('search-subtitle');
            if (sub) sub.textContent = `${allTools.length} tools, tanpa login`;

            if (filtered.length === 0) {
                listContainer.innerHTML = `
                    <div class="bg-white border border-slate-200/80 rounded-3xl p-6 text-center">
                        <div class="w-10 h-10 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2.5">
                            <i data-lucide="search-x" class="w-5 h-5"></i>
                        </div>
                        <p class="text-xs font-semibold text-slate-800">Tool tidak ditemukan</p>
                        <p class="text-[11px] text-slate-500 mt-1">Coba kata kunci lain atau pilih kategori "Semua".</p>
                    </div>
                `;
                if (window.lucide) lucide.createIcons();
                return;
            }

            listContainer.innerHTML = filtered.map(tool => `
                <button onclick="openTool('${tool.id}')" class="tool-card w-full rounded-2xl p-3.5 text-left flex items-center justify-between gap-3 group">
                    <div class="flex items-center gap-3 min-w-0">
                        <div class="w-10 h-10 rounded-2xl ${tool.bg} border flex items-center justify-center ${tool.color} shrink-0 group-hover:scale-105 transition-transform duration-300">
                            <i data-lucide="${tool.icon}" class="w-5 h-5"></i>
                        </div>
                        <div class="min-w-0">
                            <h3 class="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-slate-950 truncate">${tool.name}</h3>
                            <p class="text-[11px] text-slate-500 mt-0.5 line-clamp-1">${tool.desc}</p>
                            ${toolBadgesHtml(tool, 'mt-1')}
                        </div>
                    </div>
                    <i data-lucide="chevron-right" class="w-4 h-4 text-slate-300 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all shrink-0"></i>
                </button>
            `).join('');
            if (window.lucide) lucide.createIcons();
            attachMotionInteractions();

            if (typeof gsap !== 'undefined') {
                gsap.fromTo('#search-tools-list .tool-card',
                    { x: 10, opacity: 0 },
                    { x: 0, opacity: 1, duration: 0.35, stagger: 0.035, ease: 'power2.out', clearProps: 'transform' }
                );
            }
        }

