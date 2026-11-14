# PROMPT 044 — Pipeline Unggah Media GALERI

Status: **audit selesai; pipeline produksi belum dapat dinyatakan aman/aktif**.

Basis audit: `galeri/admin.html` dan `galeri/api-config.js` pada branch `work/prompt-043-admin-dashboard`.

## 1. Alur upload yang ditemukan

Form `#contentForm` saat ini mengumpulkan:
- Judul (wajib, maksimum 120 karakter).
- Kategori media.
- Penempatan (galeri, featured, hero).
- Deskripsi (wajib, maksimum 1000 karakter).
- Berkas (wajib; HTML menerima `image/*,video/*`).
- Status awal draft/review.

Implementasi JavaScript saat ini:
1. Mengirim metadata ke `POST /api/v1/admin/media` dengan nama file, ukuran, MIME browser, dan status draft.
2. Mengharapkan `uploadUrl` dari server.
3. Mengirim binary menggunakan `PUT` ke URL tersebut.
4. Bila status yang diminta review, memanggil `POST /api/v1/admin/media/:id/review`.
5. Memuat ulang dashboard setelah sukses.

Konfigurasi API `galeri/api-config.js` hanya menyetel `window.PB_GALERI_API_URL`; nilai default kosong. Tidak ditemukan source backend upload, storage adapter, atau validator server dalam berkas yang diaudit.

## 2. Temuan dan risiko

- `accept="image/*,video/*"` hanya petunjuk pemilih berkas, bukan validasi keamanan.
- Kategori dapat mencakup dokumen, animasi, dan tipe lain, sedangkan pemilih berkas hanya menerima gambar/video. Kategori dan format berkas belum dipetakan secara konsisten.
- MIME dari `file.type` dan nama file berasal dari browser/pengguna; tidak dapat dipercaya sebagai bukti format.
- Tidak ditemukan batas ukuran/dimensi terpusat pada frontend yang diaudit.
- Tidak ditemukan pemeriksaan signature/magic bytes, decode file, pemeriksaan malware, atau normalisasi server.
- Tidak ditemukan field teks alternatif wajib.
- Tidak ditemukan pratinjau lokal, indikator progres upload, atau pembatalan upload.
- Jika upload PUT berhasil tetapi permintaan review gagal, record/binary mungkin sudah ada; tidak ditemukan kontrak retry/idempotency untuk mencegah duplikasi.
- Upload URL sementara memang diharapkan oleh frontend, tetapi TTL, scope, metode, batas ukuran, dan validasi URL belum dapat diverifikasi.
- Tidak ada bukti backend mengikat metadata dan binary secara transaksional atau menyimpan metadata terpisah dari objek binary.

## 3. State machine yang ditetapkan

| Status | Arti | Aturan |
|---|---|---|
| `draft` | Record draf sudah dibuat | Tidak tampil publik |
| `validating` | Server memeriksa binary dan metadata | Tidak boleh dipublikasikan |
| `uploaded` | Binary tersimpan dan pemeriksaan lulus | Menunggu proses review/publikasi |
| `rejected` | Validasi atau moderasi menolak berkas | Simpan alasan aman; jangan tampil publik |
| `failed` | Proses gagal atau kedaluwarsa | Retry harus memakai idempotency key atau melanjutkan upload yang sama |

Perubahan status harus ditentukan server. Browser hanya menampilkan status yang diterima dari API.

## 4. Kebijakan validasi wajib di backend

1. Allowlist ekstensi dan MIME yang disepakati; jangan memakai wildcard sebagai kebijakan server.
2. Periksa signature/magic bytes dan decode media menggunakan parser yang aman. Cocokkan ekstensi, MIME terdeteksi, dan konten aktual.
3. Tolak file kosong, rusak, polyglot yang tidak diizinkan, dan format di luar allowlist.
4. Batas ukuran byte, dimensi gambar, durasi video, jumlah frame, dan resource decode harus berasal dari konfigurasi terpusat.
5. Terapkan batas waktu, rate limit, kuota pengguna, dan pembatasan jumlah upload.
6. Lakukan malware scanning bila tersedia, serta normalisasi/re-encode media di server sebelum publikasi.
7. Simpan binary di object storage privat; simpan metadata dan status di database. Gunakan key acak, bukan nama file pengguna sebagai path.
8. URL unggah harus singkat masa berlakunya, dibatasi ke satu objek, satu metode, ukuran/content-type yang ditentukan, dan tidak memberi akses baca publik.
9. Pastikan autentikasi, otorisasi per aksi, proteksi CSRF bila memakai cookie, serta pemeriksaan origin.
10. Jangan pernah mengandalkan validasi frontend untuk keamanan.

## 5. Metadata publik

Untuk media publik, kontrak metadata perlu mewajibkan:
- `title` yang tidak kosong.
- `alt_text` yang deskriptif untuk gambar; untuk video, caption/transkrip atau deskripsi aksesibel sesuai jenis konten.
- `description` opsional atau wajib sesuai kebijakan editorial.
- MIME terdeteksi, ukuran, dimensi/durasi, checksum, object key, pemilik, waktu unggah, status validasi, dan jejak audit.

Nama file asli disimpan sebagai metadata terbatas dan tidak digunakan langsung sebagai nama objek.

## 6. Kontrak API yang perlu disepakati sebelum coding frontend

Kontrak berikut adalah rancangan, **bukan endpoint yang sudah tersedia**:
- Buat upload intent dengan metadata dan idempotency key; server mengembalikan media ID, upload URL terbatas, batas upload, dan expiry.
- Selesaikan upload/commit; server memverifikasi objek yang benar-benar diterima, checksum, ukuran, dan hasil pemindaian.
- Ambil status media untuk menampilkan `validating/uploaded/rejected/failed`.
- Batalkan intent atau tandai upload terbengkalai agar objek sementara dibersihkan.
- Retry memakai intent/media ID yang sama atau idempotency key yang sama; jangan membuat record baru untuk retry jaringan.

API harus mengembalikan kode error terstruktur yang aman untuk pengguna dan request ID untuk diagnosis.

## 7. Pengalaman pengguna yang perlu diterapkan setelah kontrak backend tersedia

- Pratinjau lokal gambar/video sebelum upload; revoke object URL saat file diganti atau form ditutup.
- Validasi awal ukuran dan format sebagai bantuan UX, dengan pesan bahwa server tetap memvalidasi.
- Progress upload dan tombol batal hanya jika transport/storage mendukung progress dan abort.
- Status terpisah: menyiapkan, memvalidasi, mengunggah, memproses, berhasil, ditolak, gagal.
- Retry tidak menggandakan media; kegagalan setelah binary terkirim harus dapat melanjutkan/mengecek status intent.
- Tombol kirim review aktif hanya setelah status `uploaded` dikonfirmasi server.
- Alt text wajib sebelum publikasi media gambar.
- Jangan menampilkan tautan publik sebelum pemeriksaan dan kebijakan publikasi selesai.

## 8. Uji penerimaan

- Format valid untuk setiap tipe yang diizinkan.
- Ekstensi palsu, MIME palsu, signature tidak cocok, file kosong, file rusak, dan format tak diizinkan.
- Batas ukuran, dimensi, durasi, serta file tepat di atas ambang.
- Koneksi terputus sebelum upload, di tengah upload, sesudah upload tetapi sebelum commit, dan ketika mengirim review.
- Retry berulang dengan idempotency key sama tidak menggandakan record atau objek.
- Upload URL kedaluwarsa, digunakan ulang, dipakai untuk objek lain, atau metode yang tidak sesuai harus ditolak.
- Viewer/editor yang tidak berwenang tidak dapat membuat intent, mengunggah, atau mempublikasikan.
- Metadata dan objek binary konsisten; objek sementara yang gagal dibersihkan oleh job retensi.
- Tidak ada media yang tampil publik sebelum validasi dan publikasi disetujui.

## 9. Keputusan tahap ini

Prompt 044 diterapkan sebagai audit teknis, state machine, persyaratan validasi, rancangan kontrak API, UX, dan matriks uji. Implementasi backend dan pengujian storage produksi **belum dapat dilakukan secara bertanggung jawab** karena source backend/storage dan konfigurasi batas upload tidak ditemukan pada berkas yang diaudit. Frontend tidak diubah untuk mengirim endpoint spekulatif atau mengklaim validasi server telah berjalan.

Branch produksi `io` tidak diubah. Implementasi aktif memerlukan source backend dan storage adapter yang dapat diaudit, lalu perubahan harus diuji pada staging sebelum dirilis.
