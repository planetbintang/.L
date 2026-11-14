# PlanetBintang REICDB — Rancangan Data dan Operasional

**Status:** fondasi kontrak dan rancangan skema. Belum merupakan database aktif atau migrasi produksi.

## Audit kondisi saat ini

Repositori telah memiliki skema Drizzle dan migrasi SQL untuk BIOS, REIC Kamus, AIREBER, sesi, file, pengaturan, audit, dan kuota. Dependensi `@netlify/database` serta `drizzle-orm` tercantum pada aplikasi AIREBER. Dokumentasi dashboard juga menyatakan bahwa GitHub Pages hanya menyajikan aset statis.

Karena itu, REICDB pada tahap ini dibangun sebagai kontrak penyimpanan logis yang dapat diimplementasikan di atas provider tepercaya. Tidak ada klaim bahwa PostgreSQL telah diganti atau bahwa data telah dipindahkan.

## Prompt 016 — Standarisasi model data

- Definisikan koleksi dan field dengan tipe yang eksplisit.
- Gunakan ID stabil, timestamp ISO, dan versi skema.
- Tetapkan unique key untuk identitas akun dan path file dalam lingkup tenant.
- Pisahkan metadata file dari isi file besar.
- Tandai field sensitif agar tidak pernah masuk ke log atau snapshot publik.
- Rancangan awal tersedia di `reicdb/schema.v1.json`.

## Prompt 017 — Kontrak REICDB

- Gunakan interface provider-neutral agar aplikasi tidak bergantung langsung pada driver.
- Sediakan query berhalaman, transaksi, pemeriksaan kesehatan, dan batas limit.
- Batasi ukuran halaman antara 1 dan 500 record.
- Implementasi provider harus berada di server, bukan bundle GitHub Pages.
- Kontrak awal tersedia di `reicdb/provider.ts`; adapter konkret belum dibuat.

## Prompt 018 — Isolasi tenant dan kontrol akses

- Tenant dan actor wajib berasal dari middleware autentikasi server.
- Jangan menerima tenantId, role, atau scope otorisasi dari body permintaan sebagai sumber kebenaran.
- Semua operasi data tenant harus menyertakan filter tenant.
- Terapkan prinsip least privilege dan pemeriksaan kepemilikan resource.
- Hash password secara adaptif; simpan hash token sesi, bukan token mentah.
- Jangan pernah mengekspos kredensial melalui HTML, JavaScript publik, manifest, atau snapshot.

## Prompt 019 — Migrasi, backup, dan pemulihan

- Setiap perubahan skema harus memiliki nomor versi dan migrasi yang dapat ditinjau.
- Uji migrasi pada salinan data sebelum produksi.
- Gunakan backup terenkripsi, akses terbatas, dan retensi terdokumentasi.
- Uji pemulihan berkala; backup yang belum diuji bukan bukti dapat dipulihkan.
- Catat waktu backup, versi skema, hasil verifikasi, dan hasil restore.
- Jangan jalankan migrasi atau mengubah database produksi dari workflow Pages.

## Prompt 020 — Validasi dan observabilitas

- Uji kontrak provider, validasi limit, tenant isolation, transaksi, dan error handling.
- Catat metrik agregat tanpa merekam password, token, atau isi privat.
- Audit event bersifat append-only dan menyimpan aktor, aksi, resource, hasil, serta waktu.
- Sediakan health check server-side dan status koneksi yang tidak membocorkan detail rahasia.
- Publikasi dashboard hanya boleh menampilkan statistik agregat yang aman.

## Batas penerapan

GitHub Pages tidak menyediakan database server, transaksi lintas pengguna, secret server, atau kontrol akses data. Untuk aktivasi REICDB dibutuhkan provider dan backend server yang dipilih, konfigurasi environment privat, adapter yang diuji, migrasi terkontrol, serta rencana cutover dan rollback. Sampai semua itu tersedia, skema dan kontrak ini adalah fondasi pengembangan, bukan pengganti database yang sedang berjalan.
