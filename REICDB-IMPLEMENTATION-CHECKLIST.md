# REICDB — Checklist Implementasi dan Cutover

**Status:** kontrak logis awal tersedia; adapter produksi dan migrasi data belum diverifikasi.

## 1. Pemetaan dari skema yang ada

| Domain | Skema saat ini | Target REICDB |
|---|---|---|
| Akun BIOS | `bios_devices` | `users` atau koleksi identitas perangkat terpisah |
| Akun REIC Kamus | `reic_kamus_users` | `users` dengan tenant dan email ternormalisasi |
| Akun AIREBER | `aireber_users` | `users` dengan profil/kuota terpisah |
| Sesi | `*_sessions` | `sessions`, token hanya dalam bentuk hash |
| File AIREBER | `aireber_files` | `files`, metadata terpisah dari blob |
| Pengaturan | `*_settings` | `settings` per tenant dan pemilik |
| Audit | `*_audit` | `auditEvents` append-only |
| Pemakaian/kuota | `aireber_usage`, `aireber_plans` | koleksi usage dan plans dengan transaksi atomik |

Pemetaan ini adalah target konseptual, bukan instruksi untuk menggabungkan akun lintas aplikasi tanpa keputusan identitas dan tenant.

## 2. Prompt 016 — Standarisasi model data

- Gunakan ID stabil dan timestamp ISO 8601 UTC.
- Semua record memiliki versi skema.
- Tentukan tenant scope untuk data milik pengguna/organisasi.
- Normalisasi email di backend sebelum unique check.
- Gunakan unique key untuk email dalam tenant, path file per pemilik, dan token hash.
- Pisahkan metadata file dari konten/blob besar.
- Klasifikasikan password hash, token hash, dan data pribadi sebagai sensitif.

Artefak: `REICDB-SCHEMA-V1.json`.

## 3. Prompt 017 — Kontrak provider

- Provider-neutral contract tersedia di `REICDB-PROVIDER.ts`.
- Adapter hanya boleh berjalan di server tepercaya.
- Implementasi harus menerapkan pagination, transaksi, health check, dan filter tenant.
- Limit halaman adalah 1–500 record.
- Allowlist field untuk filter dan sort per koleksi.
- Tolak query field yang tidak dikenal.
- Batasi ukuran record dan payload.
- Jangan import adapter atau kredensial database ke bundle browser.

## 4. Prompt 018 — Isolasi tenant dan akses

- Tenant dan actor berasal dari middleware autentikasi server.
- Abaikan/ tolak tenantId dan role dari request body.
- Semua operasi baca/tulis/hapus harus memfilter tenant.
- Terapkan pemeriksaan kepemilikan resource pada setiap endpoint.
- Uji akses silang menggunakan dua tenant berbeda.
- Terapkan least privilege untuk service account dan operator.
- Audit akses ditolak tanpa mencatat secret.

## 5. Prompt 019 — Migrasi, backup, dan restore

- Inventaris tabel, indeks, foreign key, jumlah data, dan ukuran blob dari provider aktif.
- Tentukan RPO/RTO bersama pemilik.
- Backup terenkripsi dan disimpan terpisah.
- Jalankan migrasi di salinan data terlebih dahulu.
- Bandingkan jumlah record, unique key, relasi, dan checksum sampel.
- Uji restore ke lingkungan terisolasi.
- Sediakan rollback dan jendela cutover yang disetujui.
- Jangan jalankan migrasi produksi dari GitHub Pages atau browser.

## 6. Prompt 020 — Pengujian dan observabilitas

- Uji kontrak provider dan transaksi rollback.
- Uji pagination batas 1, 50, 500, serta penolakan 0/501.
- Uji tenant isolation untuk read, write, update, delete.
- Uji unique constraint dan foreign key.
- Health check hanya menampilkan status aman, tanpa host/credential/connection string.
- Log agregat tanpa password, token, isi privat, atau data pribadi yang tidak diperlukan.
- Audit event append-only memuat aktor, aksi, resource, hasil, dan timestamp.

Artefak uji penerimaan: `REICDB-TEST-CASES.md`.

## 7. Gerbang sebelum dinyatakan aktif

- [ ] Provider REICDB dipilih dan disetujui.
- [ ] Adapter konkret dibuat dan diuji di backend.
- [ ] Environment variable rahasia dikonfigurasi di server.
- [ ] Migrasi dan rekonsiliasi data berhasil di staging.
- [ ] Uji isolasi tenant dan hak akses lulus.
- [ ] Backup terenkripsi dan restore drill berhasil.
- [ ] Rencana rollback disetujui.
- [ ] Cutover produksi disetujui pemilik.
- [ ] Dashboard hanya menampilkan metrik agregat yang aman.

## 8. Batas saat ini

Repositori menunjukkan konfigurasi Drizzle dengan dialect PostgreSQL dan migrasi SQL yang telah ada. Penambahan kontrak REICDB ini **tidak mengganti PostgreSQL**, tidak menjalankan migrasi, dan tidak menghubungkan provider baru. GitHub Pages hanya hosting statis; adapter, secret, transaksi, dan otorisasi memerlukan backend. Jangan klaim REICDB aktif sampai seluruh gerbang di atas selesai.
