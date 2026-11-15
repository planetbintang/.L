# Prompt 215 — Database dan manajemen data AIREBER

Status: **audit skema selesai; deklarasi indeks Drizzle diselaraskan dengan migrasi SQL yang sudah ada**.

## Sumber yang diperiksa

- `aireber/db/schema.ts`
- `aireber/db/index.ts`
- `aireber/drizzle.config.ts`
- `aireber/netlify/database/migrations/20261112100000_create_aireber_account_registry/migration.sql`
- `aireber/netlify/database/migrations/20261112130000_aireber_production_quota/migration.sql`
- `aireber/src/routes/api.account.ts`

Koneksi menggunakan `drizzle-orm/netlify-db`. Konfigurasi Drizzle menunjuk ke `./db/schema.ts` dan direktori keluaran migrasi `netlify/database/migrations`.

## Model data yang ditemukan

| Tabel | Fungsi | Relasi penting |
|---|---|---|
| aireber_users | Akun, role, status, paket, kuota | induk untuk sesi, file, settings, usage |
| aireber_sessions | Hash token, masa berlaku, pencabutan | user_id → aireber_users |
| aireber_files | File dan metadata milik akun | user_id → aireber_users; unique (user_id, path) |
| aireber_settings | Preferensi akun | user_id → aireber_users; unique user_id |
| aireber_audit | Jejak tindakan akun | user_id nullable → aireber_users |
| aireber_usage | Ledger penggunaan | user_id → aireber_users |
| aireber_plans | Katalog paket | plan_key unique |

Skema juga memiliki tabel untuk filesystem, project, chat, BIOS Registry, dan REIC Kamus. Audit Prompt 215 berfokus pada tabel AIREBER account registry.

## Perubahan yang diterapkan

File `aireber/db/schema.ts` sekarang mendeklarasikan indeks Drizzle yang sudah dibuat oleh migrasi SQL sebelumnya:

- `aireber_sessions_user_idx` pada `user_id`.
- `aireber_audit_owner_created_idx` pada `(user_id, created_at)`.
- `aireber_usage_user_created_idx` pada `(user_id, created_at)`.

Indeks unik `aireber_files_user_path_idx` tetap dipertahankan. Ini menyelaraskan definisi schema dengan database migration yang ada; tidak menambahkan indeks duplikat dan tidak memerlukan migrasi database baru.

## Integritas dan isolasi data

- File dibatasi dengan pasangan `id + user_id` saat dibaca dan dihapus; penyimpanan memakai konflik unik `(user_id, path)`.
- Settings memiliki unique user_id.
- Session, file, settings, dan usage mempunyai foreign key ke akun.
- Query audit dibatasi dengan user_id akun aktif.
- Audit user_id nullable; perilaku ini dapat berguna untuk event sistem, tetapi kebijakan retensi dan identitas actor sistem belum dirumuskan.
- `aireber_files.size` dan `content` ditulis bersama aplikasi; belum ada CHECK constraint yang memastikan size sama dengan panjang byte content.
- Kolom status, role, plan, dan units berupa teks/integer biasa; enum/check constraint database belum didefinisikan.

## Risiko dan pekerjaan lanjutan

1. **Transaksi audit dan mutasi**: beberapa aksi melakukan perubahan tabel utama lalu menulis audit sebagai query terpisah. Jika audit gagal, mutasi mungkin sudah tersimpan tanpa jejak audit. Pertimbangkan transaksi Drizzle untuk aksi yang mensyaratkan atomicity.
2. **Kuota**: pastikan pemakaian kuota menggunakan operasi atomik/conditional update agar request paralel tidak melewati batas; audit ini belum memverifikasi seluruh jalur AI provider.
3. **Backup/restore**: repo tidak membuktikan bahwa backup Netlify DB aktif, retensi berjalan, atau restore pernah diuji. Perlu kebijakan backup, enkripsi, RPO/RTO, dan latihan restore.
4. **Retensi**: belum ada job retensi/pembersihan terverifikasi untuk sesi kedaluwarsa, audit, usage, dan file.
5. **Kendali skema**: package script tidak menyediakan perintah migrate/deploy khusus. Jangan menjalankan migrasi produksi otomatis dari proses build.
6. **Indeks tambahan**: evaluasi indeks pada `aireber_sessions(expires_at)` dan `aireber_audit(user_id,id)` hanya setelah melihat EXPLAIN dan beban nyata; jangan menambah indeks tanpa bukti.
7. **Pemisahan tenant**: foreign key memastikan parent ada, tetapi tidak menggantikan filter user_id di setiap query. Pertimbangkan PostgreSQL Row-Level Security hanya setelah koneksi/runtime dan kebijakan admin dipetakan.
8. **Relasi lain**: `reic_kamus_records` belum terlihat memiliki unique key komposit untuk user_id/kind/record_key; jangan mengubah data lama sebelum duplikasi diaudit.

## Checklist penerimaan

- [ ] Jalankan build dan typecheck pada lingkungan proyek.
- [ ] Verifikasi indeks aktual di PostgreSQL melalui `pg_indexes`.
- [ ] Uji dua akun: tidak boleh membaca, memperbarui, atau menghapus data satu sama lain.
- [ ] Uji transaksi mutasi + audit ketika insert audit gagal.
- [ ] Uji request paralel pada batas kuota.
- [ ] Verifikasi foreign key, unique constraint, dan data duplikat.
- [ ] Tetapkan backup terjadwal dan lakukan restore drill terukur.
- [ ] Tinjau query plan sebelum menambah indeks.

## Batas perubahan

Perubahan hanya menyelaraskan deklarasi indeks pada Drizzle schema dengan migrasi yang telah ada dan menambahkan dokumentasi audit. Tidak ada migrasi baru yang dijalankan, data produksi yang diubah, backup yang diklaim aktif, branch `io` yang disentuh, atau deployment yang dilakukan.
