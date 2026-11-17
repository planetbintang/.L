# GALERI — Alur Kerja Konten (Prompt 208)

Status audit: **terblokir untuk implementasi runtime** pada branch `docs/prompt-201-220-current-io`.

## Hasil audit repositori

- Workflow `.github/workflows/galeri-backend-ci.yml` mengharapkan direktori `galeri-server/` dan `galeri/`.
- Pada snapshot branch yang diperiksa, tidak ditemukan file atau direktori dengan awalan `galeri/` maupun `galeri-server/`.
- Workflow CI menjalankan `npm install --ignore-scripts`, `npm run check`, dan `npm test` di `galeri-server`; karena direktori tersebut belum ada pada snapshot, keberhasilan workflow tidak dapat diasumsikan.
- Belum ada bukti kode untuk model status konten, API transisi, pratinjau, antrean review, penyimpanan alasan penolakan, atau audit actor/waktu.
- Karena implementasi aktual tidak tersedia untuk diaudit, dokumen ini menetapkan kontrak target dan tidak mengklaim fitur Galeri sudah aktif.

## 1. Model status

Gunakan empat status kanonis:

| Status | Makna | Terlihat publik |
|---|---|---|
| `draft` | Konten sedang disusun | Tidak |
| `review` | Diajukan untuk pemeriksaan | Tidak |
| `published` | Disetujui dan diterbitkan | Ya |
| `archived` | Disimpan dan tidak lagi aktif | Tidak |

Status harus disimpan di backend tepercaya. Nilai status yang dikirim browser tidak boleh langsung dipercaya.

## 2. Transisi yang diizinkan

| Dari | Ke | Aktor yang diizinkan | Syarat |
|---|---|---|---|
| draft | review | pemilik/editor berizin | metadata wajib valid |
| review | draft | reviewer/editor berizin | catat catatan revisi |
| review | published | publisher/admin berizin | pratinjau dan pemeriksaan lolos |
| review | archived | admin berizin | alasan wajib |
| published | archived | admin berizin | alasan wajib |
| archived | draft | pemilik/admin berizin | pemulihan tercatat dan metadata divalidasi |

Semua transisi lain harus ditolak secara default. Perubahan status harus berupa operasi server-side atomik, memeriksa status saat ini, izin aktor, dan versi record agar pembaruan bersamaan tidak menimpa perubahan terbaru.

## 3. Metadata dan validasi

Sebelum konten masuk status `review`, validasi sekurang-kurangnya:

- Judul tidak kosong, dibatasi panjangnya, dan dipangkas spasi tepi.
- Jenis konten dan identitas pemilik valid.
- Gambar informatif memiliki teks alternatif yang bermakna; gambar dekoratif ditandai secara eksplisit sebagai dekoratif.
- Referensi media mengarah ke objek yang sah dan dapat diakses oleh pemilik/tenant yang benar.
- URL eksternal menggunakan protokol yang diizinkan.
- Ukuran teks, jumlah media, dan payload dibatasi di server.
- Data Unicode dan karakter khusus tetap utuh serta di-escape saat ditampilkan.

Kegagalan validasi harus mengembalikan kode error konsisten dan daftar field yang perlu diperbaiki tanpa membocorkan data privat.

## 4. Pratinjau dan pemisahan tampilan

- Pratinjau menggunakan renderer yang sama dengan halaman publik, tetapi diberi akses privat dan tidak dapat diindeks.
- Daftar publik hanya mengambil record berstatus `published`.
- Antrean administrasi mengambil `draft`, `review`, `published`, dan `archived` sesuai izin.
- Query pencarian publik wajib mengecualikan `draft`, `review`, dan `archived` di sisi server.
- Jangan mengandalkan penyembunyian elemen UI sebagai kontrol akses.
- Tampilkan empty state, loading state, dan error state yang berbeda.

## 5. Audit dan penolakan

Setiap transisi mencatat event append-only bila penyimpanan audit tersedia:

`actor_id`, `action`, `content_id`, `from_status`, `to_status`, `reason_code`, `reason_text` (opsional dan dibatasi), `created_at`, `request_id`.

Alasan penolakan disimpan terstruktur dengan kode alasan dan komentar opsional. Jangan memasukkan token, password, atau isi privat yang tidak diperlukan ke audit log. Waktu disimpan dalam UTC dan ditampilkan sesuai zona waktu pengguna.

## 6. Pemulihan konten

Pemulihan dari arsip harus membuat transisi baru dan mempertahankan riwayat sebelumnya. Jangan menghapus permanen record atau objek media sebagai bagian dari alur arsip. Penghapusan permanen, bila kelak diperlukan, harus menjadi kebijakan terpisah dengan otorisasi, masa retensi, dan prosedur pemulihan yang jelas.

## 7. Kontrak API target (belum diimplementasikan)

Rancangan endpoint berikut bukan klaim bahwa endpoint telah tersedia:

- `GET /api/gallery/content` — daftar sesuai cakupan izin dan filter status.
- `POST /api/gallery/content` — membuat draft.
- `PATCH /api/gallery/content/:id` — memperbarui metadata draft yang dimiliki.
- `POST /api/gallery/content/:id/submit-review` — validasi dan ajukan review.
- `POST /api/gallery/content/:id/transition` — transisi status dengan pemeriksaan izin.
- `GET /api/gallery/content/:id/preview` — pratinjau privat.

Setiap endpoint harus mengautentikasi sesi di server, memeriksa izin per tindakan, memverifikasi kepemilikan objek, membatasi payload, dan menggunakan respons error konsisten. Jangan membangun endpoint ini sebelum struktur backend, model data, dan autentikasi aktual ditemukan.

## 8. Acceptance tests wajib

1. Draft tidak pernah muncul di daftar publik.
2. Konten review tidak pernah muncul di daftar publik.
3. Konten archived tidak pernah muncul di daftar publik maupun pencarian publik.
4. Pengguna tanpa izin tidak dapat mempublikasikan konten melalui pemanggilan API langsung.
5. Pengajuan review ditolak bila judul kosong atau alt text gambar informatif hilang.
6. Transisi ilegal ditolak tanpa mengubah record.
7. Penolakan menyimpan kode alasan dan actor yang terautentikasi.
8. Setiap transisi menyimpan status asal/tujuan dan timestamp UTC.
9. Pratinjau tidak dapat diakses oleh pengguna yang tidak berwenang.
10. Pemulihan arsip mempertahankan riwayat transisi.
11. Pembaruan bersamaan tidak menimpa versi record yang lebih baru.
12. Empty state dan kegagalan API ditampilkan secara eksplisit.

## 9. Blocker dan langkah berikutnya

- [ ] Pulihkan atau identifikasi lokasi sumber sebenarnya untuk `galeri/` dan `galeri-server/`.
- [ ] Cocokkan workflow CI dengan direktori backend yang benar-benar ada.
- [ ] Audit autentikasi, model data, storage, dan API sebelum mengubah kode runtime.
- [ ] Implementasikan transisi status di backend, bukan hanya UI.
- [ ] Tambahkan fixture dan acceptance tests tanpa data produksi.
- [ ] Jalankan `npm run check` dan `npm test` hanya setelah package dan skrip tersedia; catat hasil pada SHA yang sama.

**Kesimpulan:** Prompt 208 diterapkan sebagai kontrak dan hasil audit. Implementasi runtime belum dapat dilakukan dengan aman karena direktori Galeri yang dirujuk workflow tidak ditemukan pada snapshot branch. Tidak ada perubahan pada branch produksi `io` dan tidak ada deployment.
