# Prompt 211 — Kebijakan audit trail AIREBER

Status: **diterapkan sebagian pada Account Center**

## Cakupan yang benar-benar tersedia

Tabel `aireber_audit` menyimpan `userId`, `action`, `detail`, dan `createdAt`. Dari pemanggilan audit yang ditemukan pada route API, peristiwa yang dicatat meliputi:

- `REGISTER`
- `LOGIN_FAILED` dan `LOGIN_SUCCESS`
- `LOGOUT`
- `UPDATE_PROFILE` dan `UPDATE_SETTINGS`
- `SAVE_FILE` (path, ukuran, checksum)
- `DELETE_FILE` (path)
- `ADMIN_UPDATE_MEMBER` (ID anggota, paket, status)

Actor untuk tindakan terautentikasi diambil dari sesi server, bukan dari ID actor yang dikirim klien. Peristiwa login gagal dapat tidak memiliki userId jika identitas belum tervalidasi. Password dan token sesi tidak boleh dimasukkan ke detail audit.

## Perubahan Prompt 211

1. Endpoint `GET /api/account?action=audit` tetap hanya mengembalikan event milik pengguna yang sedang login.
2. Endpoint mendukung cursor `before` berbasis ID dan `limit` 1–100 (default 50), diurutkan dari ID terbaru.
3. Account Center memuat 50 event pertama dan menyediakan aksi “Muat aktivitas sebelumnya”.
4. Panel audit menampilkan tindakan, ID event, dan waktu lokal perangkat.
5. Tidak ada endpoint klien untuk mengubah atau menghapus baris audit.

## Batasan yang belum diselesaikan

- Tidak ada jaminan append-only tingkat database; pemilik database atau proses administratif masih dapat mengubah data.
- Belum ada kebijakan retensi, ekspor, atau penghapusan terjadwal.
- Belum ada correlation/request ID yang konsisten.
- Audit lintas anggota untuk admin belum disediakan; akses saat ini sengaja dibatasi ke event akun sendiri.
- Belum ada filter tanggal atau jenis tindakan pada antarmuka.
- Cakupan event adalah yang ditemukan pada route Account API, bukan audit menyeluruh seluruh aplikasi AIREBER.
- Login gagal sebelum identitas dapat dipetakan tidak selalu memiliki actor yang dapat diatribusikan.

## Verifikasi

- Perubahan ditulis pada branch kerja untuk review melalui PR #75.
- Build dan pengujian runtime belum dijalankan. Paket AIREBER menyediakan script build, tetapi tidak menyediakan script test/typecheck khusus.
- Uji staging perlu mencakup cursor halaman berikutnya, isolasi antar akun, urutan event, zona waktu, dan tidak adanya password/token di detail.
- GitHub Pages statis tidak menjalankan endpoint audit; backend AIREBER dan database harus aktif.

Tidak ada perubahan pada branch produksi `io`, database produksi, secret, migrasi, atau deployment.
