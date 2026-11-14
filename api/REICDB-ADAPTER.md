# REICDB adapter dan konsistensi data — Prompt 087

## Status dan batas kepercayaan

Dokumen ini menetapkan kontrak integrasi penyimpanan untuk API PlanetBintang. Ini bukan implementasi database atau bukti bahwa REICDB telah terhubung. GitHub Pages tetap menjadi klien/hosting statis; seluruh operasi tepercaya dijalankan oleh backend. Tidak ada migrasi data produksi yang dijalankan oleh perubahan ini.

## 1. Adapter interface

Backend menyediakan adapter melalui interface yang tidak mengekspos detail vendor ke layanan domain:

- `getById(tenantId, id)`
- `list(tenantId, query, cursor)`
- `insert(tenantId, record, options)`
- `update(tenantId, id, expectedVersion, patch)`
- `softDelete(tenantId, id, expectedVersion, actor)`
- `runTransaction(callback, options)`
- `health()`

Semua operasi baca/tulis yang menyentuh data tenant wajib menerima tenant scope dari identitas sesi server, bukan dari parameter yang dipercaya dari browser. Adapter mengembalikan record bertipe atau error terklasifikasi; jangan meneruskan query mentah, koneksi, atau kredensial ke klien.

## 2. Typed records dan versi skema

Record persisten minimal membawa `id`, `tenantId`, `schemaVersion`, `version`, `createdAt`, dan `updatedAt`. Identitas aktor untuk perubahan audit berasal dari sesi server. Timestamp disimpan dalam UTC ISO-8601. Field yang tidak dikenal ditolak pada batas tulis kecuali secara eksplisit diizinkan oleh versi skema.

Versi kontrak awal yang didokumentasikan adalah `1`. Perubahan kompatibel dapat menambah field opsional; perubahan breaking memerlukan versi skema baru dan rencana transisi. Pembaca harus dapat mengenali versi yang tidak didukung dan gagal secara tertutup dengan error yang aman.

## 3. Migrasi

- Setiap migrasi memiliki ID unik, versi asal/tujuan, checksum, waktu, dan status.
- Migrasi bersifat berurutan, dapat diulang dengan aman (idempotent), dan memeriksa prasyarat sebelum menulis.
- Jalankan dry-run, backup terverifikasi, dan uji pada salinan data sebelum penerapan.
- Jangan menghapus/menimpa data lama dalam langkah migrasi yang sama; gunakan expand → migrate → verify → contract.
- Simpan catatan migrasi append-only. Migrasi gagal harus berhenti tanpa menandai versi target sebagai aktif.

## 4. Transaction boundary dan concurrency

Transaksi membungkus perubahan yang harus berhasil atau gagal sebagai satu unit, termasuk record domain dan metadata audit/outbox terkait. Jangan menganggap beberapa request HTTP sebagai satu transaksi. Untuk penyimpanan tanpa transaksi lintas record, gunakan pola outbox/saga yang terdokumentasi dan kompensasi yang aman.

Setiap record mutable memiliki integer `version`. Update dan delete harus membandingkan `expectedVersion` secara atomik (compare-and-swap); konflik mengembalikan `409 VERSION_CONFLICT` dan klien harus membaca ulang, bukan menimpa diam-diam. Jangan retry konflik sebagai kegagalan sementara.

## 5. Unique constraints dan tenant isolation

Constraint unik wajib didefinisikan eksplisit, termasuk cakupan tenant (misalnya `tenantId + normalizedEmail` atau `tenantId + checksum`, sesuai domain). Normalisasi dilakukan sebelum penegakan constraint dan tetap konsisten lintas adapter.

Semua key lookup, update, delete, relasi, dan pagination wajib mengikat `tenantId`. Query tanpa tenant scope ditolak. ID global yang sulit ditebak bukan pengganti otorisasi. Pengujian lintas tenant harus membuktikan bahwa tenant A tidak dapat membaca, mengubah, menghapus, atau menebak keberadaan record tenant B.

## 6. Pagination cursor

Cursor bersifat opaque, terbatas masa berlakunya bila perlu, dan ditandatangani/dilindungi integritasnya di backend. Cursor mengikat filter, urutan, tenant, dan versi query; klien tidak boleh menyusun cursor sendiri. Gunakan stable ordering dengan tie-breaker unik. Batasi page size dan tolak cursor malformed, kedaluwarsa, atau lintas tenant dengan error aman.

## 7. Retry dan dead-letter handling

Retry hanya untuk error sementara yang terklasifikasi (mis. timeout/connection reset/429/503), dengan exponential backoff, jitter, batas percobaan, dan deadline. Mutasi harus memiliki idempotency key atau operasi compare-and-swap sebelum retry. Jangan retry validation, authorization, uniqueness, atau version conflict.

Pekerjaan asinkron yang gagal setelah batas retry masuk dead-letter queue (DLQ) dengan event ID, tipe pekerjaan, tenant reference internal, attempt count, timestamps, dan kode error aman. DLQ tidak menyimpan password, cookie, token, signed URL, isi file, atau payload pribadi yang tidak diperlukan. Akses DLQ dibatasi, dipantau, dan replay memerlukan pemeriksaan idempotensi serta audit.

## 8. Backup dan integrity checks

Backup menyertakan versi skema, versi migrasi, metadata integritas, waktu snapshot, dan informasi kompatibilitas adapter. Enkripsi dan kontrol akses dikelola backend. Uji restore berkala dilakukan ke lingkungan terisolasi; keberadaan file backup saja bukan bukti dapat dipulihkan.

Integrity checks mencakup checksum snapshot, jumlah record, referential constraints, duplikasi key, versi skema yang tidak dikenal, serta konsistensi tenant scope. Hasil pemeriksaan dicatat tanpa memuat data sensitif. Restore hanya dinyatakan berhasil setelah verifikasi pasca-restore.

## 9. Adapter conformance tests

Setiap adapter wajib menjalankan suite yang sama:
1. typed record round-trip dan validasi versi skema;
2. migrasi berurutan, dry-run, idempotensi, dan kegagalan aman;
3. atomic transaction/rollback;
4. optimistic concurrency: satu update menang, update stale mendapat conflict;
5. unique constraint dalam tenant yang sama dan isolasi antar-tenant;
6. cursor stabil, filter-bound, tenant-bound, serta penolakan cursor rusak;
7. retry hanya untuk error sementara dan penghentian pada error permanen;
8. DLQ redaction, kontrol akses, dan replay idempotent;
9. backup/restore serta integrity verification;
10. error mapping yang konsisten dan tanpa kebocoran detail internal.

Jalankan suite terhadap implementasi adapter nyata sebelum menyatakan adapter conformant. Mock hanya menguji kontrak layanan, bukan membuktikan perilaku database.

## 10. Rollback plan

Sebelum migrasi: catat versi aplikasi/skema, checksum migrasi, snapshot backup, hasil dry-run, dan pemilik keputusan. Saat gagal: hentikan writer/migrasi terkait, pertahankan log dan snapshot, identifikasi batas perubahan, lalu pulihkan ke snapshot terverifikasi atau gunakan migrasi kompensasi yang telah diuji. Jangan menurunkan versi skema secara paksa atau menghapus data baru tanpa persetujuan pemilik data. Setelah rollback, jalankan integrity checks, smoke tests, dan rekonsiliasi perubahan sejak snapshot.

## Status implementasi

Diterapkan dalam Prompt 087: spesifikasi adapter, record/version invariants, migrasi, transaksi, concurrency, unique constraints, tenant isolation, cursor, retry/DLQ, backup, integrity, conformance suite, dan rollback plan; pemeriksaan statis memastikan persyaratan tersebut tetap terdokumentasi.

Belum diterapkan/terbukti: driver REICDB, koneksi database, schema registry, migration runner, transaction engine, unique indexes, tenant enforcement runtime, cursor signer, retry worker, DLQ, backup/restore jobs, serta hasil conformance/integration test terhadap penyimpanan nyata. Tidak ada data produksi yang disentuh.
