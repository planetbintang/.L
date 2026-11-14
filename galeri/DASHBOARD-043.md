# PROMPT 043 — Dashboard Admin Terpadu GALERI

Status: **audit selesai; penyempurnaan dashboard parsial; integrasi backend dan pengujian produksi tertunda**.

Basis audit: `galeri/admin.html` pada branch `work/prompt-042-rbac`. Dokumen ini tidak menganggap endpoint atau kemampuan backend tersedia bila belum terlihat pada source yang diaudit.

## 1. Inventaris dashboard saat ini

Dashboard admin sudah memiliki satu halaman terpadu dengan view:
- Ringkasan / overview dan shortcut operasional.
- Konten media dengan filter status.
- Upload dan kirim review.
- Penyimpanan media.
- Post, konten sorotan, aktivitas, berkas dihapus/arsip, dan pengaturan.
- Sidebar yang dapat diciutkan serta tata letak responsif.
- Form login dan registrasi terpisah; mode demo hanya-baca.

Karena struktur ini sudah ada, Prompt 043 tidak membuat dashboard kedua atau menggandakan halaman.

## 2. Sumber data dan tingkat kepercayaan

| Widget | Sumber yang ditemukan | Status |
|---|---|---|
| Total konten, published, draft/review | `GET /api/v1/admin/media` → `items` | Aktual hanya setelah respons server berhasil |
| Penyimpanan terpakai | `storage_used_label` pada respons media | Belum tersedia bila properti tidak dikirim; UI menampilkan tanda kosong |
| Pengguna | Tidak ditemukan endpoint/list pengguna pada dashboard | Belum tersedia |
| Publikasi terbaru | Item media dari endpoint admin | Aktual setelah pemuatan berhasil |
| Aktivitas | `GET /api/v1/admin/activity` | Aktual bila berhasil; saat ini error ditelan tanpa status yang jelas |
| Akun demo | Data lokal hard-coded dan aset demo | Simulasi pengembangan, bukan data server |
| Role dan sesi admin | `GET /api/v1/admin/session` | Verifikasi sesi melalui server saat login |

Angka ringkasan tidak boleh diisi dengan angka contoh. Mode demo harus tetap diberi label simulasi dan tidak boleh disamakan dengan data produksi.

## 3. Navigasi yang sudah ditemukan

- **Upload:** view `upload`; tersedia formulir metadata dan upload berkas melalui upload URL yang diberikan server.
- **Publish:** view `library` dengan filter draft/review/published dan view `posts`; aksi publikasi memanggil endpoint aksi media.
- **Berkas Dihapus:** view `trash`; menampilkan item archived/deleted dan tombol restore untuk item deleted dengan role admin.
- **Pengaturan:** view `settings`; saat ini berisi identitas sesi, pemeriksaan ulang akses, dan keterangan status integrasi REICDB.

Catatan: beberapa submenu yang ada mengarah ke view yang sama. Jadwal publikasi, manajemen pengguna, kategori/tag, dan integrasi REICDB tidak boleh dipromosikan sebagai fitur aktif tanpa endpoint dan implementasi server yang dapat diverifikasi.

## 4. Kesenjangan yang ditemukan

1. Pencarian teks pada tabel konten belum ditemukan.
2. Pagination belum ditemukan; daftar dirender sekaligus di browser.
3. Aktivitas menggunakan `catch{}`, sehingga kegagalan API tidak dibedakan dari daftar kosong.
4. Loading/error/retry belum konsisten pada semua widget; beberapa tombol hanya memakai `alert()`.
5. Statistik pengguna belum memiliki sumber data.
6. Penyimpanan hanya tampil jika server menyediakan `storage_used_label`.
7. Pembatasan role pada tombol frontend bukan pengganti enforcement server-side.
8. Filter yang dipilih melalui submenu perlu dipastikan konsisten dengan status aktif dan data yang ditampilkan.
9. Audit aksesibilitas perlu memeriksa fokus keyboard, label kontrol, status sidebar, dan navigasi pada perangkat kecil.

## 5. Kontrak penyempurnaan UI yang aman

Sebelum implementasi pencarian dan pagination:
- Tetapkan kontrak query server yang disepakati backend, misalnya `q`, `status`, `page`, dan `pageSize`, beserta metadata `total` dan `hasNextPage`.
- Jangan mengirim parameter spekulatif ke endpoint yang belum mendukungnya.
- Bila backend belum menyediakan pagination, UI boleh menggunakan filter/pencarian lokal dengan label jelas bahwa hasil hanya mencakup data yang telah dimuat; jangan menyebutnya pagination server.
- Setiap panel wajib membedakan status memuat, berhasil dengan data, berhasil tanpa data, dan gagal. Aksi coba lagi harus memanggil ulang sumber data panel tersebut.
- Ringkasan pengguna dan storage menampilkan “Belum tersedia” bila sumber data tidak tersedia, bukan angka perkiraan.
- Setiap tindakan admin wajib ditolak oleh server bila role tidak berwenang. UI hanya menyembunyikan/menonaktifkan kontrol sebagai lapisan pengalaman pengguna.
- Pertahankan mode demo hanya-baca dan tandai setiap datanya sebagai simulasi.

## 6. Rencana pengujian penerimaan

- Navigasi Upload, Publish, Berkas Dihapus, dan Pengaturan membuka view yang benar.
- Semua submenu yang belum memiliki fungsi nyata diberi status belum aktif atau diarahkan ke halaman induk yang relevan.
- Keyboard: Tab/Shift+Tab mencapai seluruh tombol dan filter; Enter/Space mengaktifkan kontrol; fokus terlihat; toggle sidebar memperbarui `aria-expanded` dan label aksesibel.
- Responsif: sidebar navigasi tetap dapat digunakan pada layar sempit; tabel dapat digulir tanpa merusak layout.
- Data: kegagalan API tidak ditampilkan sebagai data kosong; statistik tidak dibuat-buat; demo tidak tercampur dengan data server.
- Keamanan: uji negatif untuk viewer/reviewer/editor/admin terhadap setiap endpoint aksi dilakukan di backend, bukan hanya melalui pemeriksaan tombol frontend.
- Upload, review, publish, archive, delete, dan restore diverifikasi terhadap respons server dan audit log.

## 7. Batas penerapan pada tahap ini

Audit source frontend berhasil. Backend source/middleware tidak tersedia dalam branch yang diaudit, sehingga endpoint pengguna, pagination server, sumber kuota storage, dan enforcement izin per aksi belum dapat dibuktikan. Tidak ada endpoint baru yang direkayasa, tidak ada data contoh yang dimasukkan ke statistik produksi, dan tidak ada penghapusan permanen atau migrasi.

**Keputusan:** Prompt 043 diterapkan sebagai audit dashboard, peta sumber data, inventaris navigasi, dan kriteria penerimaan. Implementasi pencarian/pagination terhubung server dan verifikasi izin tetap menunggu kontrak serta source backend. Branch produksi `io` tidak diubah.
