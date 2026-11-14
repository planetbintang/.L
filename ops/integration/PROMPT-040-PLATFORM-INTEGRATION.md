# PROMPT 040 — INTEGRASI MODUL DAN NAVIGASI PLATFORM

Status: spesifikasi implementasi dan kriteria penerimaan; bukan bukti fitur telah aktif.

1. Inventarisasi seluruh modul aktif PlanetBintang beserta route, entry point, dependensi, dan pemiliknya.
2. Tetapkan peta navigasi utama yang menjadi sumber kebenaran bagi header, sidebar, dan tautan lintas modul.
3. Gunakan label menu Indonesia uppercase dan urutan menu yang disetujui proyek.
4. Tempatkan VMDESKTOPREIC berdekatan dengan Galeri atau Portal sesuai struktur navigasi yang berlaku.
5. Pastikan Hub, Shell, Pengaturan, Perpustakaan, Enterprise, Cari, OS MEDIA VM, Aireber, VendorDomain, dan modul lain mengarah ke route yang benar.
6. Standarkan header, sidebar yang dapat diciutkan, tombol buka/tutup, breadcrumb, dan penanda halaman aktif.
7. Jaga route dan aset relatif agar seluruh modul berjalan pada base path GitHub Pages `/.L/`.
8. Pastikan tautan antar modul tidak mengarah ke domain lama atau route yang sudah dihapus.
9. Pisahkan navigasi publik, area pengguna, dan area admin berdasarkan izin server-side.
10. Gunakan kontrak integrasi yang jelas untuk berbagi data antar modul; hindari akses langsung ke state internal modul lain.
11. Tambahkan pemeriksaan tautan internal, route tidak ditemukan, dan fallback halaman.
12. Pastikan navigasi tetap dapat digunakan pada desktop, tablet, dan ponsel.
13. Dokumentasikan integrasi yang masih berupa placeholder dan jangan menandainya sebagai koneksi aktif.
14. Uji alur lintas modul, refresh deep link, back/forward browser, serta akses pengguna dengan peran berbeda.
15. Rilis integrasi melalui pull request dan verifikasi Pages pada commit yang sama sebelum menyatakan perubahan tersedia di produksi.
