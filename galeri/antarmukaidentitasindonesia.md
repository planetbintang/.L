# PANDUAN SISTEM GALERI 100

Dokumentasi operasional untuk menu GALERI 100 pada PlanetBintang.

## Tujuan
Menu ini menyediakan ruang pengelolaan koleksi visual dengan pencarian, favorit, dan penghapusan item.

## Komponen
- `index.html`: antarmuka pengguna.
- `gallery.css`: tata letak responsif dan aksesibilitas visual.
- `gallery.js`: interaksi, validasi, pencarian, dan penyimpanan lokal.
- `system.ae`: identitas dan atribut inti.
- `system.ea`: aturan eksekusi.
- `system.aeea`: relasi entitas dan aset.
- `system.ieje`: indeks dan jejak peristiwa.
- `system.nz`: pemeriksaan status.
- `system.aireber`: skema penyimpanan AIREBER.
- `system.catalog`: katalog fitur.
- `system.policy`: kebijakan operasional.
- `system.registry`: registri konfigurasi.

## Cara menggunakan
1. Buka `index.html` melalui server statis atau halaman GALERI utama.
2. Masukkan nama item.
3. Tambahkan URL gambar HTTP atau HTTPS bila tersedia.
4. Isi keterangan singkat agar item mudah ditemukan.
5. Tekan tombol Tambah ke galeri.
6. Gunakan pencarian untuk menyaring nama dan keterangan.
7. Pilih urutan terbaru, terlama, atau nama A–Z.
8. Gunakan filter favorit untuk melihat item bertanda bintang.
9. Hapus item hanya setelah memastikan item yang dipilih benar.

## Penyimpanan AIREBER
Data contoh pada antarmuka disimpan secara lokal pada browser perangkat.
Penyimpanan lokal bukan pengganti server database bersama.
Untuk sinkronisasi lintas perangkat, sambungkan lapisan AIREBER backend yang telah diautentikasi.
Jangan menyimpan kata sandi, token, atau rahasia di berkas publik.

## Validasi dan pemeliharaan
- Pastikan semua 13 berkas tersedia pada folder menu ini.
- Pastikan tidak ada ekstensi `.json` pada paket menu.
- Pertahankan berkas lama ketika memperbarui fitur.
- Periksa konsol browser setelah perubahan JavaScript.
- Uji formulir dengan judul kosong dan URL tidak valid.
- Uji tampilan pada layar ponsel dan desktop.
- Pastikan tombol memiliki label yang jelas.
- Periksa tautan CSS dan JavaScript dari dokumen HTML.
- Cadangkan data sebelum perubahan skema penyimpanan.

## Keamanan
Validasi URL sebelum menampilkan gambar.
Gunakan HTTPS untuk aset eksternal.
Jangan menampilkan konten pengguna dengan `innerHTML`.
Batasi akses backend dengan autentikasi dan otorisasi.
Catat perubahan penting pada log audit.

## Batasan
Paket statis ini tidak mengklaim adanya sinkronisasi server otomatis.
Fitur lokal hanya tersedia pada browser dan origin yang sama.
Ketersediaan gambar eksternal bergantung pada server sumber gambar.

## Pemeriksaan rilis
Status awal: siap diuji.
Pemilik sistem: PlanetBintang.
Nama penyimpanan: AIREBER.
Ekstensi JSON: tidak digunakan.
Jumlah berkas standar: 13.

Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
Catatan pemeliharaan GALERI 100: periksa integritas berkas, aksesibilitas, dan kompatibilitas browser.
