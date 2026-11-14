# PROMPT 046 — Publikasi, Revisi, dan Penarikan Konten GALERI

Status: **audit + spesifikasi implementasi**; belum mengaktifkan workflow publikasi produksi.
Basis audit: `work/prompt-045-media-moderation` (HEAD `4cb02b13414447f5d56a85343be17a4aa79d96aa`).
Branch produksi `io` tidak diubah.

## 1. Audit mekanisme saat ini

Berkas yang diperiksa: `galeri/admin.html`, dengan konfigurasi `galeri/api-config.js`.

- Library memfilter `all`, `published`, `draft`, `review`, dan `archived`.
- Tombol `Setujui & Publish` muncul di UI untuk item `review` ketika role UI admin. Helper `action` mengirim `POST /api/v1/admin/media/:id/publish`.
- Item `published` menyediakan aksi `unpublish` dan `feature`; item juga dapat diarsipkan atau dihapus melalui aksi admin.
- Pengunggahan mengirim status awal sebagai `draft`; tombol kirim review memanggil endpoint `/review`.
- Tidak ditemukan editor revisi/version history, snapshot konten, preview publikasi khusus, scheduler yang dapat diverifikasi, alasan penarikan, atau halaman histori revisi.
- API origin kosong secara default. Source backend, database, object storage, dan scheduler tidak tersedia dalam repository yang diaudit. Endpoint yang disebut di bawah adalah rancangan kontrak, bukan endpoint yang telah dibuktikan aktif.

## 2. Definisi status publikasi

Gunakan status workflow yang terpisah secara jelas dari status moderasi:

| Status | Makna | Akses publik |
|---|---|---|
| `draft` | Konten sedang disunting | Tidak |
| `pending_review` | Menunggu moderasi | Tidak |
| `approved` | Versi tertentu telah disetujui | Tidak, sampai dipublikasikan |
| `scheduled` | Disetujui dan dijadwalkan | Tidak, sampai waktu terbit diproses server |
| `published` | Versi yang disetujui telah diterbitkan | Ya |
| `archived` | Disimpan sebagai arsip; tidak tampil di listing publik | Tidak |
| `withdrawn` | Publikasi ditarik dengan alasan dan catatan | Tidak |

Transisi yang diizinkan:
- `draft → pending_review → approved`
- `approved → scheduled → published` bila scheduler backend tersedia.
- `approved → published` melalui aksi publisher berizin.
- `published → withdrawn` dengan alasan wajib; atau `published → archived` melalui kebijakan arsip yang eksplisit.
- Revisi terhadap konten publik membuat versi baru. Versi baru kembali ke `draft`/review; versi publik lama tetap menjadi versi publik sampai versi baru disetujui dan dipublikasikan atau versi lama ditarik.
- `withdrawn` tidak dapat dipulihkan menjadi `published` dengan sekadar mengganti field status. Re-publish harus melewati persetujuan dan keputusan baru.

Jangan mencampur status moderasi (`rejected`, `needs_changes`) dengan status publikasi. Keputusan moderasi tetap menjadi prasyarat publikasi.

## 3. Waktu dan metadata

Simpan timestamp UTC terpisah:
- `created_at`: pembuatan record.
- `updated_at`: perubahan terakhir.
- `submitted_at`: pengiriman versi untuk review.
- `approved_at`: persetujuan versi.
- `scheduled_at`: waktu rencana terbit (opsional).
- `published_at`: waktu publikasi aktual dari server.
- `withdrawn_at`: waktu penarikan.
- `archived_at`: waktu pengarsipan.

Simpan actor ID untuk setiap keputusan dan perubahan penting. Jangan menimpa `published_at` dengan waktu revisi. Metadata yang tidak diubah harus dipertahankan ketika versi baru dibuat.

## 4. Versioning dan snapshot

Setiap versi konten memiliki ID/nomor monotonik, parent version, author, timestamp, checksum media, dan snapshot metadata yang diperlukan untuk merekonstruksi tampilan. Snapshot mencakup judul, deskripsi, kategori, alt text, placement, referensi media, dan metadata publik yang relevan.

- Versi yang telah disetujui tidak boleh diedit in-place.
- Sebelum mengubah konten yang sedang publik, simpan snapshot versi publik saat ini.
- Simpan referensi asset immutable atau checksum agar histori tidak menunjuk file yang telah ditimpa.
- Rollback membuat versi baru yang menyalin isi versi terdahulu; jangan menghapus jejak versi setelahnya.
- Akses histori dibatasi sesuai role; data privat dan credential tidak masuk snapshot publik.

## 5. Preview sebelum publikasi

Sediakan preview yang merepresentasikan template publik dengan versi draft/approved tertentu. Preview harus:
- menggunakan preview token singkat, terikat pada item dan versi, dengan otorisasi server;
- tidak mengindeks halaman preview (noindex) dan tidak membocorkan URL storage privat;
- menampilkan peringatan bahwa konten belum publik;
- memastikan preview versi yang sama dengan versi yang akan disetujui/dipublikasikan.

Jangan membuat URL preview publik permanen untuk konten yang belum diterbitkan.

## 6. Gerbang publikasi

Server hanya boleh memublikasikan jika:
1. actor memiliki izin publish yang sah;
2. status versi adalah `approved`;
3. keputusan approval tercatat untuk versi dan checksum yang sama;
4. validasi media lulus dan asset tersedia;
5. tidak ada revisi lebih baru yang membatalkan approval;
6. transaksi publikasi berhasil mencatat status dan timestamp secara konsisten.

UI hanya menampilkan kontrol berdasarkan kemampuan yang dikembalikan server, tetapi backend tetap menjadi sumber otoritatif. Request langsung yang melewati UI harus ditolak jika salah satu syarat tidak terpenuhi.

## 7. Penjadwalan

Fitur `scheduled` hanya boleh diaktifkan bila scheduler backend yang andal tersedia dan telah diuji. Scheduler harus:
- menggunakan UTC dan menyajikan zona waktu lokal secara eksplisit;
- memproses pekerjaan secara idempotent;
- mengunci/claim pekerjaan agar tidak diterbitkan dua kali;
- memeriksa ulang approval, versi, status, dan asset pada waktu eksekusi;
- mencatat kegagalan, retry terbatas, dan dead-letter/alert;
- mendukung pembatalan jadwal sebelum terbit dengan audit.

Tanpa scheduler, UI harus menampilkan bahwa penjadwalan belum tersedia; jangan membuat simulasi seolah-olah konten akan terbit otomatis.

## 8. Penarikan dan perilaku URL lama

Penarikan wajib menyimpan alasan terstruktur, catatan internal opsional, actor, waktu, versi, dan referensi audit. Setelah penarikan:
- halaman publik tidak lagi menyajikan konten;
- media private/signed access dicabut atau dibiarkan kedaluwarsa sesuai storage design;
- record dan histori tetap tersimpan sesuai kebijakan retensi;
- jangan menghapus permanen asset atau metadata yang dibutuhkan untuk audit.

Perilaku URL lama harus dipilih dan didokumentasikan oleh kebijakan produk:
- halaman konten yang ditarik dapat merespons `410 Gone` bila permanen tidak tersedia;
- `404 Not Found` hanya bila kebijakan privasi/keamanan memang mengharuskan penyamaran keberadaan;
- redirect hanya ke pengganti yang setara dan tidak menyesatkan.
Jangan mengarahkan semua URL yang ditarik ke homepage tanpa konteks. Cache/CDN harus diinval idasi atau diberi TTL yang sesuai agar konten yang ditarik tidak tetap tampil.

## 9. Kontrak API usulan (belum aktif)

Rancangan endpoint:
- `GET /api/v1/admin/media/:id/versions`
- `POST /api/v1/admin/media/:id/versions` untuk membuat versi revisi.
- `GET /api/v1/admin/media/:id/versions/:version/preview` atau mekanisme preview token yang setara.
- `POST /api/v1/admin/media/:id/publish` dengan `version_id`, `expected_version`, dan idempotency key.
- `POST /api/v1/admin/media/:id/schedule` hanya jika scheduler siap.
- `POST /api/v1/admin/media/:id/withdraw` dengan `reason_code`, `reason_text`, dan `expected_version`.
- `POST /api/v1/admin/media/:id/rollback` yang membuat versi baru dari snapshot lama.

Semua endpoint perlu validasi server, CSRF/session protection yang sesuai, RBAC, ownership/cakupan, rate limit, idempotensi, dan audit. Nama dan bentuk endpoint harus diselaraskan dengan backend aktual sebelum implementasi.

## 10. Konflik penyuntingan dan rollback

Gunakan optimistic concurrency melalui `expected_version`/ETag. Jika dua editor menyimpan versi dari basis yang sama, hanya satu yang berhasil; yang lain menerima `409 Conflict` dan harus membandingkan perubahan. Jangan last-write-wins tanpa peringatan. Rollback tidak menghapus revisi sesudah snapshot target; ia membuat revisi baru yang dapat ditinjau dan disetujui seperti biasa.

## 11. Batas hosting statis

GitHub Pages hanya menyajikan aset statis. Ia tidak menjalankan database, autentikasi server, scheduler, transaksi publikasi, atau invalidasi storage/CDN secara otomatis. File yang didorong ke branch publik dapat terpublikasi melalui deployment statis terlepas dari status moderasi GALERI, kecuali proses build/deploy secara eksplisit hanya mengambil record publik yang sah dari backend.

Karena itu, jangan menaruh konten privat/draft dalam direktori Pages yang dapat diakses publik. Untuk publikasi dinamis, backend harus menjadi sumber record publik yang sah atau pipeline build harus memverifikasi manifest publik yang ditandatangani/terpercaya.

## 12. Matriks uji penerimaan

1. Draft, pending, approved, scheduled, published, archived, dan withdrawn memiliki transisi yang tervalidasi.
2. Publisher tidak dapat menerbitkan versi yang belum disetujui.
3. Approval untuk versi lama tidak berlaku setelah versi baru dibuat.
4. Revisi menyimpan snapshot dan metadata lama; rollback membuat versi baru.
5. Preview hanya dapat dibuka oleh actor berizin dan tidak terindeks.
6. Dua editor menyimpan bersamaan: satu menerima konflik, tanpa kehilangan metadata.
7. Penarikan memerlukan alasan dan mencatat actor/timestamp; histori tetap dapat ditelusuri.
8. URL lama mengikuti kebijakan 410/404/redirect yang terdokumentasi dan cache tidak menyajikan konten tertarik.
9. Scheduler (jika tersedia) idempotent, memeriksa ulang approval, dan tidak menerbitkan versi usang.
10. Request API langsung tanpa hak akses atau dengan versi/status salah ditolak.
11. Demo tetap baca-saja; tidak ada klaim penjadwalan aktif tanpa backend.
12. Pipeline hosting statis tidak memasukkan draft/private ke output publik.

## 13. Kriteria selesai dan batasan saat ini

Prompt 046 telah diterapkan pada level audit dan rancangan. Implementasi produksi belum dapat dinyatakan selesai: backend, version store, preview authorization, scheduler, publikasi transaksional, serta pengujian staging tidak tersedia untuk diverifikasi. Tidak ada endpoint spekulatif yang ditambahkan ke frontend. Sebelum aktivasi, implementasikan dan uji kontrak terhadap backend GALERI yang sebenarnya.
