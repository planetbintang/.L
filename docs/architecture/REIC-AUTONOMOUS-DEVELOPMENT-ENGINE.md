# REIC Autonomous Development Engine — Fondasi dan Kontrak

Status dokumen: rancangan implementasi bertahap; **bukan bukti worker AI sudah aktif**.

## Tujuan

Membangun mesin REIC yang mengerjakan antrean perubahan kode secara berurutan dalam sesi berbatas waktu, menyimpan checkpoint yang dapat dipulihkan, menguji setiap tahap, dan menerbitkan laporan/notifikasi setelah sesi berakhir.

Mesin ini berjalan pada infrastruktur repository/runner yang dikonfigurasi. Percakapan ChatGPT bukan proses latar belakang dan tidak dapat dijanjikan tetap aktif berjam-jam setelah percakapan berhenti.

## Batas yang tidak boleh dilanggar

1. Jangan mengarang isi prompt yang tidak ditemukan. Prompt 1–250 dan 1–1500 harus berasal dari sumber yang dapat ditelusuri; audit cakupan melaporkan ID yang belum tersedia.
2. Jangan menganggap jumlah katalog, file, atau baris kode sebagai ukuran penyelesaian. Pembuatan ratusan miliar/triliunan baris tidak realistis dan tidak menjadi target; targetnya adalah fitur terukur, kode ringkas, teruji, dan dapat dipelihara.
3. Jangan menulis langsung ke branch produksi `io` dari agent. Gunakan branch sesi dan Pull Request.
4. Jangan menjalankan shell, REIC, JavaScript, atau kode hasil AI secara bebas di browser publik.
5. Jangan memasukkan token, kredensial, data privat, atau isi secret ke prompt, artefak, commit, atau log.
6. Jangan menandai tugas selesai hanya karena file dibuat. Status selesai memerlukan pemeriksaan dan bukti tes.
7. Jangan menjalankan migrasi, mengubah DNS/pembayaran, menghapus data, atau menerbitkan produksi tanpa gerbang dan otorisasi yang sesuai.

## Model sesi yang disarankan

Satu sesi mempunyai:
- `sessionId`: ID unik dan stabil.
- `status`: queued, running, paused, completed, failed, cancelled, atau needs-review.
- `startedAt`, `updatedAt`, `endedAt`: timestamp ISO-8601.
- `timeBudgetMinutes`: batas eksplisit per sesi; maksimum awal yang disarankan 300 menit agar ada ruang untuk finalisasi sebelum batas job runner.
- `promptScope`: rentang prompt yang benar-benar ditemukan dan disetujui.
- `currentTaskId` dan `nextTaskId`: posisi antrean.
- `checkpointRef` dan `checkpointSha`: commit terakhir yang dapat dipulihkan.
- `completedTasks`, `blockedTasks`, `failedTasks`: daftar ID beserta bukti.
- `testSummary`, `changedFiles`, `notificationStatus`: ringkasan hasil.

Setiap task menyimpan sumber prompt, tujuan, dependensi, daftar file yang disentuh, hasil tes, commit, dan status. Catatan sesi bersifat append-only secara logis; koreksi dicatat sebagai event baru, bukan menghapus sejarah.

## Siklus kerja

1. **Discover** — baca HEAD branch target, inventaris prompt, PR terbuka, status CI, dan dokumen rekonstruksi.
2. **Plan** — pilih satu prompt berikutnya yang sumbernya tersedia; verifikasi dependensi dan kriteria penerimaan.
3. **Implement** — buat perubahan kecil pada branch sesi, tanpa menyentuh file di luar cakupan.
4. **Validate** — jalankan lint, typecheck, unit/contract tests, pemeriksaan keamanan dan link sesuai modul.
5. **Checkpoint** — commit hasil tahap yang lolos; simpan status dan SHA agar sesi dapat dilanjutkan.
6. **Review gate** — kegagalan, perubahan berisiko, ketidakpastian sumber, atau tes yang tidak tersedia mengubah status menjadi blocked/needs-review.
7. **Continue** — lanjut ke task berikutnya hanya setelah checkpoint aman.
8. **Finalize** — hentikan worker saat anggaran waktu habis atau antrean selesai; buat laporan sesi.
9. **Notify** — tampilkan status akhir di GitHub Actions summary dan tautkan run/PR. Email/push hanya boleh diaktifkan setelah provider dan penerima dikonfigurasi serta diuji.

## Eksekusi berkelanjutan dan pemulihan

- Runner harus mempunyai batas waktu keras per job dan batas total sesi; tidak ada loop tanpa batas.
- Sesi panjang dipecah menjadi beberapa job/run yang membaca checkpoint terakhir.
- Retry hanya untuk kegagalan sementara yang dikenali, dengan batas percobaan dan backoff.
- Gunakan concurrency lock per session agar dua worker tidak mengerjakan task yang sama.
- Jika runner berhenti, checkpoint terakhir tetap menjadi titik pemulihan; task yang belum di-commit dikembalikan ke antrean.
- Jangan menganggap workflow selesai jika commit, artifact, atau notifikasi gagal disimpan.

## Integrasi AI

AI provider belum dikonfigurasi atau diverifikasi oleh dokumen ini. Implementasi provider harus:
- membaca API key hanya dari GitHub Actions Secrets atau secret manager;
- memakai model/provider yang dipilih secara eksplisit melalui konfigurasi non-rahasia;
- menerapkan timeout, batas token/biaya, retry terbatas, dan redaksi log;
- mengirim hanya konteks repository minimum yang dibutuhkan;
- menghasilkan patch terstruktur, bukan menjalankan instruksi sebagai shell;
- memvalidasi path, ukuran, file terlindungi, secret scanning, dan diff sebelum menulis;
- membuat branch/PR untuk review manusia;
- tidak pernah mengklaim bahwa model telah bekerja ketika kredensial/provider tidak tersedia.

## Notifikasi akhir

Laporan setiap sesi setidaknya memuat:
- ID sesi, waktu mulai/akhir, durasi, status, dan alasan berhenti;
- jumlah task selesai/terblokir/gagal;
- prompt ID dan sumber spesifikasi yang digunakan;
- daftar file baru/diubah/dihapus beserta commit;
- hasil tes per tahap dan tes yang tidak dijalankan;
- checkpoint terakhir, branch, SHA, dan tautan PR;
- notifikasi yang berhasil/gagal.

Notifikasi GitHub Actions merupakan kanal awal. Notifikasi email/push bukan aktif secara default dan tidak boleh disimulasikan.

## Tahapan implementasi

### Tahap A — Tata kelola dan kontrak
- Dokumen ini, model status sesi, skema task/checkpoint, dan kebijakan branch.
- Audit prompt coverage dan daftar sumber yang dapat dibuktikan.

### Tahap B — Queue dan checkpoint runtime
- Parser antrean tervalidasi, penyimpanan checkpoint, lock/concurrency, pemulihan, retry terbatas.
- Uji unit untuk state transition, crash recovery, duplikasi event, dan batas waktu.

### Tahap C — AI provider adapter
- Adapter provider yang hanya aktif jika secret dan konfigurasi valid.
- Batas biaya/token, timeout, output patch terstruktur, secret scanning, dan sandbox.

### Tahap D — Quality gates dan review
- Validasi sintaks/build/test sesuai modul, diff policy, branch protection, PR, dan approval.
- Tidak ada auto-merge atau auto-deploy ke `io`.

### Tahap E — Notifikasi dan dashboard
- Ringkasan sesi, daftar hasil, status checkpoint, dan tautan run.
- Integrasi email/push setelah provider terkonfigurasi dan diuji.

### Tahap F — Operasi berkelanjutan
- Uji sesi terbatas beberapa jam, pemutusan paksa, pemulihan, duplikasi trigger, dan laporan.
- Perluasan durasi hanya setelah stabilitas dan biaya terukur.

## Kondisi saat ini yang diketahui

- Repository: `planetbintang/.L`; branch produksi: `io`.
- Workflow `.github/workflows/automation-backend.yml` saat ini menyiapkan request record dan file baru yang diberikan secara eksplisit. Workflow itu **belum memanggil AI coding provider**.
- Script `scripts/run-system-automation.mjs` membuat status `prepared-for-review`; ia bukan agent implementasi kode.
- Dokumen `REKONSTRUKSI-SISTEM.md` menetapkan audit sebelum perubahan, kompatibilitas GitHub Pages, pemisahan frontend/backend, dan larangan eksekusi kode arbitrer.
- PR #75 (Prompt 201–220) dan PR #87 (Prompt 221) masih draft/open ketika audit ini dibuat; jangan menganggapnya sudah tergabung.
- Commit terbaru yang ditemukan pada `io` saat audit: `aefccba99cae8afce63a75dcc666b61141332f53`, menambahkan audit cakupan prompt berbasis bukti.

## Kriteria penerimaan fondasi

- [ ] Skema sesi/task/checkpoint disepakati dan divalidasi.
- [ ] Queue dapat melanjutkan dari checkpoint tanpa mengulang task yang sudah selesai.
- [ ] Worker memiliki batas waktu dan berhenti dengan status eksplisit.
- [ ] Setiap tahap menyimpan commit/artefak dan bukti tes.
- [ ] Provider AI tidak aktif tanpa secret/config valid.
- [ ] Semua perubahan AI berada pada branch/PR, bukan langsung ke `io`.
- [ ] Ringkasan akhir memuat file, tes, SHA, status, dan alasan berhenti.
- [ ] Uji crash recovery, retry, concurrency, dan notifikasi lulus.

Dokumen ini adalah fondasi desain dan daftar pekerjaan. Sampai semua kriteria di atas benar-benar diimplementasikan dan diuji, REIC Autonomous Development Engine harus ditampilkan sebagai **direncanakan / belum aktif**, bukan sesi AI yang sedang berjalan.
