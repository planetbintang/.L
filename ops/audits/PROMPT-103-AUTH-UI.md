# PROMPT 103 — FORMULIR LOGIN DAN REGISTRASI

Tanggal: 2026-11-15
Branch: `work/prompts-101-120-gallery-admin-quality`

## Implementasi
- Mengganti placeholder paket `bintang/packages/reicauth/index.html` dengan pratinjau formulir Masuk dan Registrasi.
- Mode formulir saling eksklusif.
- Label permanen, tipe email, autocomplete, batas panjang, dan validasi sisi klien.
- Pesan kesalahan per kolom serta fokus ke kolom pertama yang tidak valid.
- Tombol tampil/sembunyikan kata sandi dengan status aksesibel.
- Pesan status menjelaskan bahwa backend belum dikonfigurasi dan tidak ada akun/sesi yang dibuat.
- Memperbarui README dengan batas implementasi dan prasyarat produksi.

## Pengamanan dan batasan
Tidak ada kata sandi yang disimpan ke localStorage, URL, atau dikirim ke server. Tidak ada klaim autentikasi nyata. Backend, hashing, sesi, CSRF, rate limiting, verifikasi email, dan pemulihan akun belum tersedia dalam paket yang diperiksa.

## Status
Prompt 103: implementasi UI dasar selesai pada branch kerja. Pengujian browser lintas perangkat dan integrasi backend masih diperlukan sebelum dinyatakan siap produksi.
