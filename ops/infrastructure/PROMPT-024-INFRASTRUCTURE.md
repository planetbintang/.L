# Prompt 024 — Pengembangan Infrastruktur

Status: peta arsitektur dan standar kesiapan; tidak membuat resource cloud atau mengubah konfigurasi produksi.

1. Kelompokkan infrastruktur menjadi frontend statis, backend API, database, object storage, identitas, observabilitas, dan CI/CD.
2. Tandai GitHub Pages sebagai hosting statis; jangan menganggapnya menjalankan API server atau database.
3. Tempatkan operasi rahasia, autentikasi, otorisasi, dan transaksi pada layanan backend tepercaya.
4. Gunakan REICDB sebagai kontrak koleksi dan adapter sampai engine serta API tervalidasi.
5. Pertahankan PostgreSQL/Drizzle yang berjalan sampai migrasi REICDB melewati seluruh cutover gate.
6. Pisahkan lingkungan development, staging, dan production.
7. Simpan konfigurasi nonrahasia dalam konfigurasi lingkungan yang terversi.
8. Simpan secret hanya pada secret manager atau konfigurasi server yang sesuai.
9. Tetapkan health check untuk setiap layanan yang benar-benar memiliki endpoint.
10. Catat dependensi, batas jaringan, pemilik layanan, dan jalur eskalasi.
11. Terapkan TLS, least privilege, rate limit, dan audit untuk endpoint terlindungi.
12. Pantau kapasitas, latensi, error rate, dan status workflow dari sumber yang dapat diverifikasi.
13. Dokumentasikan prosedur deploy, rollback, rotasi secret, dan pemulihan.
14. Uji perubahan infrastruktur di staging sebelum produksi.
15. Minta persetujuan eksplisit sebelum membuat resource berbiaya atau mengubah layanan produksi.

## Peta komponen

| Lapisan | Tanggung jawab | Batas saat ini |
|---|---|---|
| GitHub Pages | Aset dan UI statis | Tidak menjalankan API rahasia |
| Backend API | Identitas, akses, transaksi | Harus dideploy terpisah |
| PostgreSQL/Drizzle | Persistensi server yang ada | Jangan dihapus sebelum cutover |
| REICDB | Kontrak collection/document | Belum menjadi engine produksi |
| Object storage | Payload media/file | Perlu provider dan kebijakan akses |
| GitHub Actions | Validasi dan publikasi | Status harus dibaca per commit |

