# REIC Autonomous Engine — tahap fondasi

Status: implementasi antrean tugas lokal-browser dan pengujian otomatis. Ini bukan klaim bahwa AI dapat menulis kode atau menjalankan pekerjaan tanpa worker eksternal.

## Yang benar-benar berjalan

- Antrean tugas persisten melalui adapter Storage browser.
- Validasi payload JSON, batas 64 KiB per payload/result, batas jumlah tugas, dan batas penyimpanan.
- Dependensi tugas: pekerjaan turunan baru dapat diambil setelah semua dependensi sukses.
- Penjadwalan prioritas, lease worker, pemulihan lease kedaluwarsa, retry terbatas, dan pembatalan.
- Riwayat event audit dan subscription untuk pembaruan antarmuka.
- API JavaScript: `createREICAutonomousEngine(options)`, `enqueue`, `claimNext`, `complete`, `fail`, `cancel`, `inspect`, `list`, `history`, `subscribe`.

## Batasan yang disengaja

1. Penyimpanan saat ini berada di browser/perangkat yang sama; tidak sinkron lintas perangkat dan bukan database server.
2. Engine hanya mengatur status dan antrean. Engine tidak mengeksekusi kode, shell, prompt, atau file REIC arbitrer.
3. Worker nyata harus disediakan oleh backend terautentikasi dengan izin minimum, validasi, timeout, isolasi, dan audit.
4. GitHub Pages tetap menjadi frontend statis; operasi repository memerlukan GitHub API atau workflow berizin.
5. localStorage bukan transaksi terdistribusi. Jangan menjalankan beberapa tab sebagai worker bersamaan untuk beban produksi.

## Pengujian

Jalankan: `node --test tests/reic-autonomous-engine.test.mjs`

## Langkah integrasi berikutnya

- Hubungkan tampilan status RILE IRC ke `inspect()` dan `subscribe()`.
- Tambahkan adapter antrean server dengan kontrak yang sama, autentikasi dan optimistic concurrency.
- Tambahkan worker terbatas untuk tugas allowlist: audit, validasi, pembuatan patch terkontrol, dan pengujian.
- Simpan artefak dan hasil ke RILEMANAGER hanya melalui backend berizin; jangan menyamakan localStorage dengan penyimpanan permanen repository.
