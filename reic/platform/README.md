# REIC Master Runtime — systems 01–10

Runtime integrasi untuk sepuluh komponen REIC. `createREICMasterRuntime` menerima implementasi Autonomous Engine, Development Orchestrator, RILE IRC service, RILEMANAGER, Execution Engine, State Persistence, Dependency Engine, dan Integrity Engine. Workflow dan Recovery dibuat dari dependency yang disediakan; seluruh sepuluh komponen didaftarkan ke System Registry.

## Siklus kerja
1. Bangun adapter storage dan komponen backend sesuai lingkungan.
2. Daftarkan handler bernama pada Execution Engine (allowlist).
3. Buat Master Runtime dan panggil `start()`.
4. Kirim workflow melalui `components.workflowEngine`; worker memproses satu tugas melalui `runOnce()`.
5. Gunakan State Persistence untuk checkpoint dan Recovery Engine untuk pemulihan.
6. Hubungkan RILE IRC melalui `connectIRC()` untuk notifikasi operasional.

## Batas keamanan
- Worker hanya menjalankan handler yang didaftarkan; tidak ada eval, shell arbitrer, atau eksekusi kode dari pesan IRC.
- Worker berjalan saat dipanggil oleh host. Tidak ada klaim proses latar belakang berjam-jam pada GitHub Pages/browser.
- `RILEMANAGER` Node filesystem dan adapter browser adalah dua adapter berbeda. GitHub Pages tidak menyediakan akses filesystem server.
- Untuk otonomi berkelanjutan diperlukan backend/worker terautentikasi dengan scheduler, secret management, observability, dan kebijakan izin.

Jalankan pengujian: `node --test tests/reic-platform-*.test.mjs`.
