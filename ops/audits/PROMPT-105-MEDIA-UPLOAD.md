# PROMPT 105 — ALUR UNGGAH DAN PUBLIKASI MEDIA

Tanggal: 2026-11-15

## Hasil pemeriksaan
- Tidak ditemukan implementasi unggah Galeri pada paket yang diperiksa.
- Tidak ada direktori `galeri-server/` dalam tree commit, walaupun workflow CI/deploy merujuk direktori tersebut.
- Tidak ada endpoint storage atau kontrak API unggah yang dapat diverifikasi.
- Tidak ada mekanisme server-side untuk memeriksa isi berkas, MIME, ukuran, izin admin, atau audit log.

## Keputusan keamanan
Form unggah yang hanya berjalan di browser tidak dapat memberikan penyimpanan persisten atau publikasi terkontrol. Karena itu, tombol unggah/publikasi tidak dibuat sebagai simulasi dan tidak ada berkas yang diunggah ke produksi.

## Prasyarat implementasi
1. Sediakan backend dan object storage dengan konfigurasi rahasia di server.
2. Validasi ukuran, MIME, signature/isi berkas, dan nama objek di server.
3. Terapkan otorisasi admin pada endpoint, bukan hanya menyembunyikan tombol.
4. Buat alur draft, review, dan publish yang eksplisit.
5. Tambahkan metadata judul, deskripsi, dan teks alternatif.
6. Tambahkan idempotency, audit log, pembatalan, dan penanganan kegagalan.
7. Uji unggah, pratinjau, publikasi, dan pemulihan pada staging.

## Status
Prompt 105 **tertahan oleh backend dan object storage yang belum tersedia**. Tidak ada perubahan data produksi atau operasi destruktif.