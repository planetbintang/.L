# PROMPT 045 — Moderasi dan Persetujuan Media GALERI

Status: **audit + spesifikasi implementasi; belum merupakan kontrol moderasi produksi**.
Basis audit: `work/prompt-044-media-upload-pipeline` (HEAD `c3865771546c9d63a13b60eda963fbfb7396a31d`).
Branch produksi `io` tidak diubah.

## 1. Hasil audit kode yang tersedia

Berkas yang diperiksa: `galeri/admin.html` dan `galeri/api-config.js`.

- Library memiliki filter `all`, `published`, `draft`, `review`, `archived`; belum ada filter `rejected` atau `needs_changes`.
- Baris berstatus `review` menampilkan tombol `Setujui & Publish` untuk kondisi UI `admin.role === 'admin'`. Tombol itu memanggil `POST /api/v1/admin/media/:id/publish` melalui helper `action`; kontrol klien bukan pengganti otorisasi server.
- Pengiriman review saat ini memakai `POST /api/v1/admin/media/:id/review`. Alur upload di Prompt 044 mengirim metadata dan binary, lalu meminta review.
- Tidak ditemukan UI alasan penolakan, pengembalian untuk revisi, antrean terpisah per keputusan, tanggal filter, atau riwayat keputusan moderasi khusus.
- Aktivitas umum dibaca dari `GET /api/v1/admin/activity`, tetapi source backend, skema audit, dan implementasi otorisasi tidak tersedia untuk diverifikasi.
- `galeri/api-config.js` menetapkan origin API kosong secara default. Karena backend tidak tersedia pada source yang diaudit, endpoint di bawah adalah kontrak usulan, bukan endpoint aktif.

## 2. Model status dan transisi

Status moderasi yang disarankan:

| Status | Makna | Visibilitas publik |
|---|---|---|
| `draft` | Disimpan oleh pengunggah | Tidak |
| `pending_review` | Menunggu moderator | Tidak |
| `approved` | Disetujui, menunggu publikasi terpisah | Tidak |
| `published` | Telah dipublikasikan oleh aksi sah | Ya |
| `rejected` | Ditolak dengan alasan | Tidak |
| `needs_changes` | Dikembalikan untuk perbaikan | Tidak |
| `archived` | Diarsipkan; bukan keputusan moderasi | Tidak |

Transisi yang diizinkan:
- `draft → pending_review` oleh pemilik yang terautentikasi.
- `pending_review → approved | rejected | needs_changes` oleh moderator berizin.
- `needs_changes → draft → pending_review` setelah pemilik memperbaiki dan mengirim ulang.
- `approved → published` melalui aksi publikasi terpisah oleh peran yang memiliki izin publish.
- `published → archived` atau penarikan publikasi melalui aksi terpisah yang tercatat.
- `rejected` tidak dapat dipublikasikan langsung; pemilik mengajukan versi/perbaikan baru melalui alur yang ditetapkan backend.

Setiap transisi harus divalidasi di server dengan status asal yang diharapkan. Jangan menerima status baru langsung dari payload klien.

## 3. Antrean dan tampilan moderator

Sediakan tampilan terpisah atau filter tab:
- Menunggu: `pending_review`
- Disetujui: `approved`
- Ditolak: `rejected`
- Perlu revisi: `needs_changes`

Informasi minimum per item: ID media, judul, kategori/jenis, deskripsi, alt text bila gambar, waktu pengiriman, waktu perubahan, pemilik dalam bentuk nama tampilan atau ID internal minimum, status validasi berkas, serta preview aman yang diberikan server. Jangan tampilkan email pribadi, token, path storage privat, metadata EXIF sensitif, atau URL signed yang masih berlaku kepada moderator yang tidak memerlukannya.

Filter tanggal menggunakan waktu server (rentang `created_at`/waktu submit), status, dan pagination server-side. Tetapkan zona waktu tampilan secara eksplisit; simpan timestamp UTC.

## 4. Keputusan dan alasan

Keputusan moderator wajib berupa salah satu:
- `approve` — catatan opsional.
- `reject` — alasan wajib dan kode alasan terstruktur.
- `request_changes` — alasan wajib, instruksi perbaikan yang spesifik.

Kode alasan awal yang dapat dikonfigurasi: `copyright_or_rights`, `privacy_or_personal_data`, `unsafe_or_prohibited`, `misleading_metadata`, `low_quality_or_corrupt`, `wrong_category`, `other`. Untuk `other`, teks penjelasan wajib. Pesan untuk pengunggah harus jelas, sopan, dan tidak membocorkan data pelapor atau informasi investigasi internal.

Pengunggah hanya dapat mengubah metadata/berkas miliknya ketika status `draft` atau `needs_changes`, sesuai aturan server. Perubahan setelah submit harus membuat versi baru atau mengembalikan status ke draf dan menghapus persetujuan versi lama.

## 5. Hak akses

- Pengunggah: melihat status miliknya, mengirim untuk review, dan memperbaiki item miliknya yang dikembalikan.
- Reviewer/moderator: melihat antrean sesuai cakupan, memutuskan review; tidak otomatis memiliki hak publish, menghapus akun, atau mengubah peran.
- Publisher/admin berizin: menerbitkan hanya item `approved` yang versi kontennya sama dengan versi yang disetujui.
- Demo: baca-saja; tidak boleh memanggil aksi perubahan.
- Owner: mengelola konfigurasi dan penugasan peran melalui alur terpisah dengan audit.

Semua izin wajib ditegakkan pada backend untuk setiap request. Menyembunyikan tombol di HTML tidak dianggap kontrol akses.

## 6. Kontrak API usulan (belum aktif)

Kontrak berikut hanya rancangan untuk implementasi backend:
- `GET /api/v1/admin/moderation?status=pending_review&from=...&to=...&cursor=...`
- `GET /api/v1/admin/media/:id/moderation`
- `POST /api/v1/admin/media/:id/decisions` dengan `{ decision, reason_code, reason_text, expected_version }`
- `GET /api/v1/admin/media/:id/decisions` untuk histori yang dapat dibaca sesuai izin.
- `POST /api/v1/admin/media/:id/publish` hanya untuk status `approved`, versi yang cocok, dan validasi media yang lulus.
- Endpoint pengunggah untuk daftar status miliknya dan submit ulang harus memeriksa ownership di server.

Respons keputusan perlu mengembalikan status final, versi, ID keputusan, waktu server, dan actor reference yang aman. Gunakan idempotency key untuk aksi keputusan dan publikasi.

## 7. Audit, konkurensi, dan integritas publikasi

Catat append-only: media ID, versi, status asal/tujuan, keputusan, kode/alasan, actor ID, timestamp UTC, request/correlation ID, dan sumber perubahan. Pengguna biasa tidak boleh mengubah atau menghapus histori. Akses audit dibatasi dan perubahan administratif juga diaudit.

Untuk dua moderator yang memproses item sama, gunakan optimistic concurrency (misalnya `expected_version`/ETag) atau transaksi compare-and-swap. Hanya satu keputusan yang boleh menang; keputusan kedua menerima konflik `409` dan harus memuat ulang item. Jangan menimpa keputusan pertama secara diam-diam.

Publikasi harus atomik terhadap pemeriksaan: status `approved`, versi cocok, file tervalidasi/tersedia, dan keputusan sah tercatat. Media yang pending/rejected/needs_changes, gagal validasi, atau berubah setelah disetujui tidak boleh mendapat URL publik. Jangan mengandalkan status dari browser.

## 8. Notifikasi

Kirim notifikasi hanya melalui kanal yang secara eksplisit dikonfigurasi dan diaktifkan. Jika tidak ada kanal, simpan status keputusan di dashboard tanpa mengirim pesan keluar. Jangan menambahkan email, webhook, atau layanan eksternal secara otomatis. Notifikasi tidak boleh memuat signed URL atau detail privat.

## 9. Matriks uji penerimaan

1. Pengunggah dapat mengirim media tervalidasi ke antrean; tidak dapat menyetujui atau memublikasikan.
2. Moderator dapat melihat metadata minimum dan preview aman; tidak dapat mengakses data privat yang tidak diperlukan.
3. Moderator dapat menyetujui, menolak (alasan wajib), atau meminta revisi.
4. Alasan kosong untuk reject/needs_changes ditolak server dengan validasi yang jelas.
5. Pengunggah hanya dapat memperbaiki item miliknya yang berstatus `needs_changes`; perubahan membuat versi baru dan mencabut approval versi sebelumnya.
6. Item `pending_review`, `rejected`, `needs_changes`, atau gagal validasi tidak dapat dipublikasikan, termasuk melalui request API langsung.
7. Publikasi hanya berhasil setelah keputusan approval sah untuk versi yang sama tercatat.
8. Dua moderator memutus item yang sama: satu sukses, satu menerima konflik; tidak ada histori yang tertimpa.
9. Histori keputusan memuat actor dan timestamp server serta tidak dapat diubah pengguna biasa.
10. Filter status/tanggal dan pagination tidak mencampur item lintas hak akses.
11. Demo tetap baca-saja; aksi mutasi ditolak backend.
12. Notifikasi tidak dikirim ketika kanal belum dikonfigurasi.
13. Uji regresi memastikan alur upload, library, trash, dan publish lama tidak rusak.

## 10. Kriteria selesai dan batasan saat ini

Prompt 045 dapat dinyatakan **terdokumentasi pada level audit/kontrak**. Belum dapat dinyatakan aktif/selesai secara produksi karena source backend, database, enforcement RBAC, penyimpanan audit, dan environment staging tidak tersedia pada source yang diperiksa. Jangan menambahkan endpoint frontend spekulatif atau mengklaim moderasi aman sebelum backend dan pengujian integrasi tersedia.

Langkah implementasi berikutnya: verifikasi repository/backend GALERI yang sebenarnya, implementasikan state machine + otorisasi + audit secara transaksional, lalu jalankan pengujian positif/negatif di staging sebelum menghubungkan UI.
