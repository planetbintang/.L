# PROMPT 031 — FONDASI API PLANETBINTANG

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Petakan seluruh kebutuhan API berdasarkan modul dan pemilik data; jangan membuat endpoint duplikat.
2. Tetapkan kontrak URL, versi, metode HTTP, format JSON, dan tipe konten untuk setiap endpoint.
3. Kelompokkan endpoint publik, pengguna terautentikasi, dan administratif dengan batas akses yang jelas.
4. Gunakan validasi skema pada semua input; tolak properti tak dikenal bila berisiko.
5. Standarkan respons sukses dengan struktur data dan metadata yang konsisten.
6. Standarkan respons gagal dengan kode HTTP, kode kesalahan stabil, dan pesan aman.
7. Pastikan autentikasi dan otorisasi dilakukan di server, bukan hanya dengan menyembunyikan tombol UI.
8. Terapkan pembatasan laju untuk login, pencarian, unggahan, dan endpoint sensitif.
9. Gunakan pagination, filter, dan batas ukuran untuk daftar yang berpotensi besar.
10. Tambahkan idempotency untuk operasi yang dapat terkirim ulang seperti publikasi dan sinkronisasi.
11. Catat request ID, waktu, endpoint, status, dan durasi tanpa merekam kata sandi atau token.
12. Dokumentasikan CORS, CSRF, kebijakan cookie, dan aturan origin sesuai arsitektur deployment.
13. Siapkan pengujian kontrak untuk skema, status, otorisasi, dan skenario input tidak valid.
14. Jangan menaruh rahasia API di JavaScript publik atau menganggap GitHub Pages menyediakan backend.
15. Rilis bertahap melalui lingkungan uji; aktifkan endpoint produksi hanya setelah pemeriksaan keamanan dan observabilitas lulus.
