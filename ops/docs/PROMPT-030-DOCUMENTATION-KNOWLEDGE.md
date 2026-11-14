# Prompt 030 — Dokumentasi dan Pusat Pengetahuan REIC

Status: struktur dokumentasi dan standar kontribusi; bukan portal dokumentasi interaktif yang telah dipublikasikan.

1. Tetapkan dokumentasi sebagai sumber rujukan teknis yang memiliki pemilik.
2. Kelompokkan dokumentasi menjadi pengguna, administrator, developer, operator, dan API.
3. Sediakan halaman mulai cepat yang menjelaskan tujuan dan batas sistem.
4. Dokumentasikan arsitektur frontend statis, backend, database, dan integrasi eksternal.
5. Dokumentasikan struktur repositori dan tanggung jawab direktori penting.
6. Sediakan panduan instalasi dan konfigurasi tanpa memuat secret.
7. Dokumentasikan alur autentikasi, peran, izin, dan batas akses.
8. Dokumentasikan kontrak REICDB, skema, validasi, dan strategi migrasi.
9. Dokumentasikan alur Galeri, File Manager, VMDESKTOPREIC, dan modul terkait.
10. Sediakan referensi API berdasarkan endpoint yang benar-benar tersedia.
11. Tambahkan panduan troubleshooting dengan gejala, penyebab, dan langkah verifikasi.
12. Sertakan changelog dan tautkan perubahan ke commit atau pull request.
13. Beri versi pada dokumentasi yang terikat pada perilaku atau skema aplikasi.
14. Tinjau tautan rusak, contoh kedaluwarsa, dan instruksi yang tidak lagi berlaku.
15. Wajibkan pembaruan dokumentasi sebagai bagian dari review perubahan fitur.

## Struktur pusat pengetahuan

- `docs/getting-started/` — pengenalan dan mulai cepat.
- `docs/architecture/` — arsitektur dan batas layanan.
- `docs/user-guides/` — panduan pengguna.
- `docs/admin/` — panduan administrator.
- `docs/development/` — kontribusi, pengujian, dan standar kode.
- `docs/api/` — referensi API terverifikasi.
- `docs/operations/` — deployment, backup, dan pemulihan.

Dokumentasi harus menyatakan status fitur secara jujur: tersedia, eksperimental, direncanakan, atau belum tersedia.
