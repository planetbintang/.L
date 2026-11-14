# PROMPT 103 — FORMULIR LOGIN DAN REGISTRASI

Tanggal: 2026-11-15
Branch: `work/prompts-101-120-gallery-admin-quality`

## Pemeriksaan repositori
- Paket `bintang/packages/reicadminhub` dan `bintang/packages/reicuseradmin` masih berupa template generik.
- Tidak ditemukan entry point login/registrasi khusus pada paket Galeri yang sedang diterapkan.
- Workflow `.github/workflows/galeri-backend-ci.yml` dan `galeri-backend-deploy.yml` merujuk direktori `galeri-server/`, tetapi direktori tersebut tidak ada pada tree commit yang diperiksa.
- Dengan demikian, workflow bukan bukti bahwa backend autentikasi telah tersedia atau terpasang.

## Keputusan implementasi
Form login/registrasi tidak dibuat sebagai simulasi yang seolah-olah mengautentikasi pengguna. Tanpa backend, form sisi klien tidak dapat memverifikasi identitas, membuat sesi aman, melakukan hashing kata sandi, membatasi percobaan login, atau memulihkan akun.

## Prasyarat sebelum implementasi
1. Tentukan layanan backend dan endpoint autentikasi resmi.
2. Implementasikan penyimpanan kredensial dengan hashing adaptif pada server.
3. Gunakan cookie sesi Secure, HttpOnly, dan SameSite.
4. Terapkan CSRF protection, rate limiting, masa berlaku sesi, dan logout server-side.
5. Tentukan skema pengguna, verifikasi email, dan pemulihan akun.
6. Siapkan lingkungan staging dan pengujian keamanan tanpa data produksi.

## Status
Prompt 103: **terblokir oleh prasyarat backend**, bukan dinyatakan selesai. Tidak ada kredensial atau data pengguna yang dibuat, dan tidak ada endpoint autentikasi palsu ditambahkan.