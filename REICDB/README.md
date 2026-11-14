# REICDB — Fondasi Data PlanetBintang

Status: fondasi arsitektur dan spesifikasi, bukan database produksi yang telah terpasang.

REICDB dirancang sebagai lapisan data aplikasi PlanetBintang. Implementasi harus membedakan:
- **Server of record**: penyimpanan otoritatif untuk data bersama, akun, izin, transaksi, dan publikasi.
- **Client cache/offline**: penyimpanan lokal browser untuk draft dan cache non-sensitif. Tidak boleh menjadi sumber otorisasi.
- **Static assets**: berkas publik yang dipublikasikan bersama GitHub Pages.

GitHub Pages tidak menyediakan proses backend atau database persisten bersama. Karena itu, IndexedDB di browser tidak dapat menggantikan PostgreSQL/REICDB server-side untuk multi-user atau akses admin.

## Prompt 016 — Model data dan skema

Gunakan `schema.json` sebagai kontrak awal entitas:
- `records`: data aplikasi dengan ID stabil, namespace, versi skema, waktu, dan payload.
- `audit_events`: metadata audit tanpa rahasia atau isi kredensial.
- `sync_state`: cursor sinkronisasi per namespace/perangkat.
- `schema_migrations`: catatan versi migrasi.

Setiap entitas harus memiliki pemilik/tenant yang divalidasi server, timestamp UTC, dan aturan retensi. Data akun, token, password, dan secret tidak boleh masuk ke cache umum.

## Prompt 017 — Operasi data

Operasi CRUD harus melalui repository/service interface yang tervalidasi. Server memeriksa identitas, otorisasi objek, skema, ukuran payload, dan konflik versi. Operasi multi-record yang harus atomik wajib memakai transaksi di server. Jangan menyusun SQL dari input pengguna.

## Prompt 018 — Versi dan migrasi

- Versi skema dinaikkan hanya melalui migrasi bernomor yang dapat ditinjau.
- Migrasi memiliki langkah maju, pemeriksaan prasyarat, dan strategi pemulihan.
- Uji migrasi pada salinan data sebelum produksi.
- Jangan menghapus/menulis ulang data pengguna secara otomatis saat aplikasi dibuka.
- Simpan kompatibilitas baca/tulis lintas versi selama masa transisi.

## Prompt 019 — Backup dan pemulihan

Backup server harus terenkripsi, terjadwal, memiliki retensi, dan diuji pemulihannya. Ekspor browser hanya untuk data lokal milik pengguna dan harus meminta persetujuan eksplisit. Impor wajib memvalidasi format, ukuran, versi skema, dan konflik; tampilkan ringkasan sebelum perubahan diterapkan. Backup bukan sekadar menyalin cache browser.

## Prompt 020 — Integritas, privasi, dan keamanan

- Terapkan least privilege dan otorisasi server-side pada setiap operasi.
- Validasi semua data masuk di server; validasi browser hanya untuk UX.
- Gunakan parameterized queries, rate limit, audit event minimal, dan enkripsi transport.
- Hindari menyimpan data pribadi atau rahasia di localStorage/IndexedDB.
- Terapkan kebijakan retensi, penghapusan, ekspor, dan pemulihan yang jelas.
- Sinkronisasi menggunakan versi/ETag atau mekanisme konflik eksplisit; jangan diam-diam menimpa perubahan terbaru.
- Uji isolasi tenant, akses lintas pengguna, replay, konflik, dan pemulihan.

## Status implementasi

Berkas dalam direktori ini menyediakan kontrak skema, panduan, dan contoh cache browser non-sensitif. Belum ada endpoint database server REICDB yang dapat diverifikasi dari branch ini. Jangan mengklaim penyimpanan multi-user atau data produksi aktif sebelum backend dan pengujian integrasi tersedia.

## Kriteria penerimaan

- [ ] Skema tervalidasi dengan JSON Schema draft 2020-12.
- [ ] Semua entitas sensitif berada pada server of record.
- [ ] Otorisasi objek/tenant diuji pada server.
- [ ] Migrasi diuji terhadap fixture data.
- [ ] Backup terenkripsi dan restore drill berhasil.
- [ ] Konflik sinkronisasi terdeteksi dan diselesaikan eksplisit.
- [ ] Tidak ada secret atau password pada aset publik/cache.
- [ ] GitHub Pages tetap hanya menjadi frontend statis.
