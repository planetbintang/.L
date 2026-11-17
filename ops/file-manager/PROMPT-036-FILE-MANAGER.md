# PROMPT 036 — FILE MANAGER PLANETBINTANG

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Inventarisasi struktur direktori aktual dan bedakan folder sumber, konfigurasi, cache, data, dan hasil build.
2. Gunakan label antarmuka berbahasa Indonesia yang konsisten, termasuk nama File Manager sesuai standar proyek.
3. Pastikan navigasi folder menampilkan path aktif dan status yang jelas ketika folder kosong atau tidak ditemukan.
4. Sediakan tampilan daftar dan grid dengan kolom nama, tipe, ukuran, pemilik, serta waktu perubahan bila tersedia.
5. Implementasikan pencarian nama berkas dengan debounce dan batas hasil yang terukur.
6. Tambahkan filter tipe berkas dan pengurutan yang stabil tanpa mengubah data sumber.
7. Validasi operasi buat folder, rename, pindah, salin, dan hapus pada lapisan penyimpanan yang berwenang.
8. Gunakan dialog konfirmasi untuk penghapusan dan sediakan pemulihan bila backend mendukung trash.
9. Batasi unggahan berdasarkan ukuran, tipe MIME, izin pengguna, dan kebijakan penyimpanan.
10. Jangan menampilkan folder privat atau repositori yang tidak memiliki izin akses.
11. Bedakan metadata indeks repositori dari berkas fisik yang benar-benar dapat dibaca atau diunduh.
12. Tampilkan status operasi, progres, dan pesan kesalahan yang dapat ditindaklanjuti tanpa membocorkan detail internal.
13. Pastikan kontrol dapat digunakan dengan keyboard, pembaca layar, dan layar ponsel.
14. Uji path traversal, nama berkas berbahaya, akses lintas pengguna, konflik nama, dan kegagalan jaringan.
15. Dokumentasikan batasan mode statis GitHub Pages; operasi berkas nyata memerlukan API/backend dan penyimpanan terotorisasi.
