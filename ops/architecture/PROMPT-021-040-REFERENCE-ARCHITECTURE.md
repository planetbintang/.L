# ARSITEKTUR REFERENSI PLANETBINTANG 021–040

Status: sistem tata kelola dan rancangan penguatan. Belum menyatakan kontrol runtime telah aktif.

1. Pisahkan platform menjadi frontend statis, API/backend, layanan identitas, database, object storage, job worker, dan observabilitas.
2. Frontend GitHub Pages hanya menyajikan aset statis; seluruh operasi rahasia dan data terlindungi harus melewati backend tepercaya.
3. Gunakan satu API gateway atau facade per lingkungan sebagai pintu masuk yang terversi dan terdokumentasi.
4. Kelompokkan domain menjadi identity, gallery, file management, repository catalog, search, desktop workspace, dan platform configuration.
5. Setiap domain memiliki model data, pemilik, kontrak API, aturan izin, dan rangkaian pengujian sendiri.
6. Gunakan PostgreSQL/Drizzle sebagai sumber data operasional yang sudah ada sampai migrasi alternatif tervalidasi.
7. Tempatkan file media di object storage; simpan metadata, pemilik, status publikasi, dan referensi objek di database.
8. Gunakan antrean pekerjaan untuk sinkronisasi, thumbnail, indeks pencarian, dan tugas yang memerlukan retry.
9. Gunakan transactional outbox atau pola konsistensi setara untuk mencegah event hilang saat transaksi data berhasil.
10. Pisahkan development, staging, dan production dengan konfigurasi, kredensial, serta data yang tidak saling tercampur.
11. Kelola secret melalui secret manager atau environment backend; jangan masukkan secret ke bundel frontend atau log.
12. Gunakan role-based access control dengan pemeriksaan kepemilikan resource dan kebijakan akses pada server.
13. Tambahkan request ID, structured logs, metrics, tracing, dan audit events dengan redaksi data sensitif.
14. Setiap layanan wajib menyediakan health/readiness checks, dokumentasi dependensi, dan prosedur rollback.
15. Integrasi antar domain harus melalui kontrak stabil; larang akses langsung ke tabel atau state internal domain lain tanpa adapter.
