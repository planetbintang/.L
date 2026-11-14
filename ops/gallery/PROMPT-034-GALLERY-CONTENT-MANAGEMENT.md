# PROMPT 034 — MANAJEMEN GALERI DAN KONTEN

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Tetapkan model konten Galeri: berkas media, judul, deskripsi, pemilik, status, dan waktu publikasi.
2. Pisahkan tampilan publik Galeri dari dashboard pengelolaan dan rute autentikasi.
3. Pastikan sidebar Galeri dapat diciutkan dan dibuka kembali dengan tombol yang jelas serta aksesibel.
4. Pisahkan formulir login dan registrasi dengan navigasi yang tegas tanpa mencampur status formulir.
5. Susun dashboard admin dengan menu Upload, Publish, Berkas Dihapus, Draft, dan Pengaturan.
6. Validasi ekstensi, MIME sebenarnya, ukuran, dimensi, dan nama berkas di sisi server.
7. Gunakan nama penyimpanan acak dan cegah path traversal serta penimpaan berkas.
8. Simpan metadata pemilik dan izin akses untuk setiap aset.
9. Gunakan status draft, review, published, archived, dan deleted dengan transisi yang tervalidasi.
10. Publikasi dan penghapusan harus memerlukan izin server-side serta konfirmasi tindakan yang merusak.
11. Tambahkan pratinjau gambar, teks alternatif, lazy loading, dan ukuran thumbnail yang efisien.
12. Siapkan folder demo `/rileon/demo` hanya sebagai contoh terkontrol; jangan campur dengan unggahan produksi.
13. Pastikan contoh gambar memiliki lisensi atau dibuat sendiri dan metadata sampel diberi label demo.
14. Uji tampilan responsif, navigasi keyboard, keadaan kosong, kegagalan unggah, dan pemulihan berkas.
15. Hubungkan Galeri ke API penyimpanan yang nyata; jangan menampilkan unggahan atau publikasi berhasil jika hanya tersimpan lokal di browser.
