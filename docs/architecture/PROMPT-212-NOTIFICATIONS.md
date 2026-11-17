# Prompt 212 — Notifikasi dan pusat pesan AIREBER

Status: **fondasi navigasi dan dokumentasi diterapkan; pengiriman/inbox belum aktif**.

## Inventaris hasil audit

- Backend Account API saat ini menyediakan profil, file teks, pengaturan, penggunaan, daftar anggota untuk admin, dan audit trail.
- Tidak ditemukan tabel notifikasi/pesan, endpoint inbox, worker pengiriman, provider email, push service, atau antrean delivery.
- Preferensi `emailNotice` tersimpan sebagai pengaturan akun. Preferensi ini bukan bukti bahwa email benar-benar dikirim.
- Riwayat audit pada Monitoring adalah catatan aktivitas akun, bukan inbox pesan dan tidak boleh ditampilkan sebagai notifikasi yang belum dibaca.
- Tidak ada pesan demo yang boleh dicampur dengan data operasional.

## Perubahan Prompt 212

1. Menambahkan navigasi **Notifikasi & Pesan** pada Account Center.
2. Menyediakan panel pusat pesan dengan empty state yang menjelaskan bahwa kanal belum aktif.
3. Menjelaskan bahwa preferensi email hanya menyimpan pilihan pengguna; pengiriman memerlukan provider dan worker.
4. Mengarahkan pengguna ke Monitoring untuk melihat audit trail, tanpa menyebutnya sebagai inbox.
5. Menggunakan `aria-live="polite"` pada area status empty state.
6. Tidak membuat endpoint, tabel, push notification, atau pesan contoh yang tidak didukung backend.

## Kontrak yang diperlukan sebelum aktivasi backend

- Payload berversi dengan `schemaVersion`, `kind`, `title`, `body`, `createdAt`, dan metadata non-sensitif.
- Kategori dibedakan antara pemberitahuan sistem dan pesan pengguna.
- Kepemilikan penerima ditetapkan server; jangan menerima recipient user ID dari klien sebagai otoritas.
- Status `readAt` harus disimpan per penerima bila dukungan unread/read dibangun.
- Idempotency key atau deduplikasi harus mencegah pengiriman ganda.
- Batasi ukuran, frekuensi, dan jenis konten; jangan kirim token, password, atau detail privat ke kanal publik.
- Email/push memerlukan provider, worker, konfigurasi rahasia server, retry terbatas, dan observabilitas kegagalan.
- Push browser memerlukan service worker, izin eksplisit pengguna, serta pengelolaan subscription dan pencabutan.

## Uji penerimaan yang masih diperlukan

- [ ] Member hanya dapat melihat pesan miliknya sendiri setelah backend inbox tersedia.
- [ ] Perubahan status read/unread hanya memengaruhi penerima yang berwenang.
- [ ] Payload invalid, terlalu besar, atau berisi tujuan yang tidak sah ditolak.
- [ ] Pengiriman duplikat tidak membuat pesan ganda.
- [ ] Kegagalan provider tercatat tanpa membocorkan isi sensitif.
- [ ] Preferensi email OFF mencegah pengiriman email non-wajib.
- [ ] Navigasi dan empty state dapat digunakan dengan keyboard dan pembaca layar.
- [ ] Pesan sistem, pesan pengguna, dan audit trail tetap terpisah.

## Batas rilis

Belum ada migrasi database atau pengiriman pesan. Jangan menyatakan email, push, inbox, unread/read, atau notifikasi real-time aktif. Verifikasi build dan uji staging masih diperlukan. Branch produksi `io`, database produksi, secrets, dan deployment tidak diubah.
