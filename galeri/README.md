# Galeri PlanetBintang — Prompt 016–020

Halaman ini menyediakan fondasi validasi berkas dan pratinjau lokal. Ini bukan layanan unggah atau publikasi produksi.

## Prompt 016 — Validasi unggah
- Menerima JPEG, PNG, WEBP, dan GIF.
- Batas ukuran 8 MB dan menolak berkas kosong.
- Validasi ulang di backend tetap wajib sebelum penyimpanan produksi; MIME browser tidak dapat dipercaya sebagai kontrol keamanan final.

## Prompt 017 — Status publikasi
- Konten yang baru dipilih ditandai DRAF LOKAL.
- Setelah validasi, kartu ditandai SIAP DITINJAU.
- Status tersebut hanya state browser, bukan status publikasi server. Tidak ada klaim konten sudah diterbitkan.

## Prompt 018 — Aksesibilitas gambar
- Judul dan alt text diwajibkan.
- Pratinjau menggunakan alt text, lazy loading, dan decoding async.
- Alt harus menjelaskan makna gambar, bukan sekadar nama file.

## Prompt 019 — Penanganan gambar gagal
- Event error pada elemen gambar mengganti pratinjau dengan fallback yang dapat dibaca.
- Berkas tidak didukung, kosong, atau terlalu besar ditolak dengan pesan yang jelas.

## Prompt 020 — Alur publikasi
1. Pilih gambar.
2. Isi judul dan alt text.
3. Jalankan validasi lokal.
4. Tinjau pratinjau.
5. Kirim ke backend terautentikasi untuk validasi server, penyimpanan, metadata, dan persetujuan admin.
6. Tampilkan di galeri publik hanya setelah backend menyatakan status published.

## Batasan deployment
GitHub Pages tidak menyimpan unggahan pengguna secara permanen. Integrasi produksi memerlukan API backend, penyimpanan media, otorisasi admin, dan mekanisme publikasi. Jangan menyimpan kredensial atau menaruh rahasia API pada JavaScript publik.

## Berkas
- `index.html` — halaman Galeri publik yang sudah ada; dipertahankan tanpa ditimpa.
- `validasi-media.html` — halaman terpisah untuk validasi dan pratinjau lokal.
- `gallery.css` — tampilan responsif.
- `gallery.js` — validasi sisi klien dan pratinjau lokal.
