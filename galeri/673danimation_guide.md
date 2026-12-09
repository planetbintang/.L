# 67. 3D Animation — Panduan Sistem Galeri PlanetBintang

## Tujuan sistem
Sistem ini mengelola animasi 3D dalam satu pengalaman galeri terintegrasi. Sistem bukan modul terpisah dan tetap menggunakan navigasi utama Galeri PlanetBintang.

## Fungsi utama
1. Impor model.
2. Lihat adegan.
3. Atur kamera.
4. Ekspor pratinjau.

## Format yang didukung
GLB, GLTF, OBJ, FBX, MP4. Format di atas menjadi daftar validasi awal pada antarmuka.

## Struktur 13 berkas
1. `index.html` — struktur halaman, kontrol koleksi, unggah, dan dialog pratinjau.
2. `style.css` — tema, tata letak, kartu, toolbar, panel unggah, dan responsivitas.
3. `app.js` — validasi, pencarian, filter, pratinjau, penghapusan sesi, dan adapter penyimpanan.
4. `system.reic` — identitas sistem dan kontrak integrasi REIC.
5. `style.reicss` — token tampilan khusus REIC.
6. `runtime.reicjs` — kontrak runtime dan event lifecycle.
7. `guide.reicg` — petunjuk operasi dan pemeliharaan.
8. `schema.reicdb` — skema kompatibilitas data AIREFER.
9. `storage.ae` — penyimpanan utama privat.
10. `public.ea` — indeks aset yang boleh dipublikasikan.
11. `display.aeea` — definisi tampilan dan fungsi galeri.
12. `layers.ieje` — susunan lapisan antarmuka.
13. `core.nz` — inti, border, dan latar penyangga.

## Prosedur penggunaan
1. Buka sistem dari halaman utama Galeri PlanetBintang.
2. Gunakan pencarian untuk menyaring nama aset.
3. Pilih format untuk mempersempit koleksi.
4. Tekan tombol pilih berkas untuk membuka pemilih lokal.
5. Sistem memeriksa ekstensi dan ukuran maksimal 250 MB.
6. Berkas yang lolos ditampilkan sebagai kartu koleksi pada sesi browser.
7. Gunakan tombol Pratinjau untuk melihat konten yang didukung browser.
8. Gunakan tombol Hapus untuk mengeluarkan aset dari daftar sesi.
9. Gunakan Atur ulang untuk menghapus filter pencarian.
10. Sambungkan adapter AIREFER untuk penyimpanan persisten.

## Integrasi AIREFER
Adapter opsional `window.AIREFERGalleryAdapter` menyediakan metode `saveAsset(metadata)`. Metode harus mengembalikan Promise dan menolak Promise jika penyimpanan gagal. Data privat disimpan pada AE. Data yang dipilih untuk publikasi diproyeksikan ke EA melalui proses otorisasi terpisah.

## Validasi dan keamanan
- Nama berkas ditampilkan menggunakan `textContent`, bukan HTML mentah.
- Ekstensi divalidasi menggunakan daftar format yang ditetapkan.
- Ukuran maksimum unggahan sesi adalah 250 MB per berkas.
- Berkas duplikat dengan nama dan ukuran sama ditolak pada sesi yang sama.
- Jangan menganggap daftar sesi browser sebagai penyimpanan permanen.
- Lakukan pemeriksaan MIME dan pemindaian server saat adapter backend diaktifkan.
- Terapkan autentikasi dan otorisasi sebelum menulis ke AE atau EA.
- Jangan menaruh token, kata sandi, atau kredensial di berkas publik.

## Pengujian penerimaan
1. Halaman dapat dibuka tanpa kesalahan JavaScript.
2. Pencarian memfilter nama berkas secara langsung.
3. Filter format hanya menampilkan ekstensi yang dipilih.
4. Berkas format yang tidak didukung ditolak.
5. Berkas lebih dari batas ukuran ditolak.
6. Kartu aset dibuat setelah validasi berhasil.
7. Dialog pratinjau dapat dibuka dan ditutup.
8. Penghapusan memperbarui jumlah aset.
9. Layout tetap terbaca pada layar ponsel.
10. Kegagalan adapter AIREFER ditampilkan sebagai status, bukan dianggap berhasil.

## Pemeliharaan
Perbarui daftar format pada `schema.reicdb`, `runtime.reicjs`, dan `app.js` secara konsisten. Pertahankan nama field AIREFER agar kompatibilitas data tidak rusak. Perubahan tema dilakukan pada `style.css` dan `style.reicss`. Jalankan pengujian penerimaan setelah setiap perubahan.

## Status implementasi
Antarmuka dan pengelolaan daftar sesi berjalan di browser. Penyimpanan permanen, pemrosesan media khusus, dan publikasi memerlukan adapter backend AIREFER yang benar-benar terhubung.