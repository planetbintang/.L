# REIC Systems 01–10 — paket fondasi

Paket ini menambahkan fondasi implementasi untuk 10 sistem:
01 Autonomous Engine dan 02 Development Orchestrator tetap menggunakan modul antrean dan DAG yang sudah ada di root repository.
03 RILE IRC tetap menggunakan core/service pada reic/irc.
04 RILEMANAGER menyediakan file adapter Node.js dengan pembatasan root path dan atomic rename.
05 Execution Engine hanya menjalankan handler yang didaftarkan (allowlist), bukan shell/kode arbitrer.
06 State Persistence menyediakan JSON revision dan checkpoint.
07 Workflow Engine mengirim workflow melalui orchestrator.
08 Dependency Engine memvalidasi graph dan urutan topologis.
09 Integrity Engine menghasilkan dan memeriksa manifest SHA-256.
10 Recovery Engine memulihkan checkpoint dan retry terbatas.

System Registry mendata komponen untuk kontrak 01–10. Ini adalah fondasi modul yang dapat diuji, bukan klaim seluruh sistem sudah terhubung pada produksi. Adapter file memakai Node.js dan tidak berjalan langsung di browser GitHub Pages. Autonomy tetap memerlukan worker/backend terautentikasi. Jalankan: `node --test tests/reic-platform-*.test.mjs`.
