# PROMPT 041 — Manajemen Pengguna dan Profil

Status: **AUDIT SELESAI · IMPLEMENTASI PENYIMPANAN PROFIL TERTAHAN MENUNGGU BACKEND**

Branch kerja: `work/prompt-041-user-profile`
Landasan: Prompt 041–060 pada PR #68.

## 1. Hasil audit kode yang ada

- Halaman publik GALERI sudah memiliki bagian `#accountPanel`, formulir login/registrasi `#galeriAuthForm`, indikator akun, tombol keluar, dan wadah `#galeriProfile`.
- Login memanggil `POST /api/v1/login`; registrasi memanggil `POST /api/v1/register`.
- Profil saat ini dibaca melalui `GET /api/v1/me` pada fungsi `loadGaleriProfile()`.
- Data penyimpanan dibaca melalui `GET /api/v1/files`.
- Admin memverifikasi sesi melalui `GET /api/v1/admin/session`.
- `galeri/api-config.js` hanya menyediakan konfigurasi origin API kosong secara default. Backend tidak dapat diasumsikan tersedia.
- Profil yang ditampilkan sekarang hanya berupa teks nama/email. Belum ditemukan alur edit profil, avatar, versi skema profil, atau kontrak endpoint pembaruan.
- Tidak ditemukan implementasi backend `/api/v1/me` pada pencarian kode repository yang dapat diakses dalam audit ini.

## 2. Model profil kanonis yang diusulkan

Versi skema: `1`

```json
{
  "schema_version": 1,
  "id": "server-generated-stable-id",
  "display_name": "Nama tampilan",
  "bio": "Deskripsi singkat",
  "avatar": null,
  "public": {
    "display_name": true,
    "bio": true,
    "avatar": true
  },
  "private": {
    "email": "verified-account-email"
  },
  "created_at": "server timestamp",
  "updated_at": "server timestamp"
}
```

ID, email terverifikasi, timestamp, dan keputusan privasi wajib ditetapkan/divalidasi server. Jangan mengirim password, token sesi, data autentikasi, atau metadata keamanan ke profil publik.

## 3. Kontrak backend yang diperlukan sebelum fitur edit diaktifkan

### Baca profil
- `GET /api/v1/me`
- Wajib memerlukan sesi terautentikasi.
- Mengembalikan profil milik sesi aktif saja.
- Tidak boleh menerima ID pengguna target dari browser untuk membaca profil privat.

### Perbarui profil
- `PATCH /api/v1/me`
- Wajib memerlukan sesi terautentikasi dan perlindungan CSRF sesuai mekanisme cookie/session backend.
- Field yang dapat diubah hanya `display_name` dan `bio`; ID, email terverifikasi, role, kuota, dan timestamp sistem tidak boleh diubah oleh payload pengguna.
- Validasi panjang, normalisasi teks, dan pembatasan laju dilakukan server.
- Server mengembalikan profil kanonis setelah perubahan berhasil.
- Perubahan harus tercatat pada audit log dengan actor ID dan waktu server.

### Avatar (tahap lanjutan)
- Gunakan alur unggah sementara yang dikelola backend.
- Verifikasi MIME aktual, signature, ukuran, dimensi, dan hasil pemindaian di server.
- Jangan menerima URL avatar eksternal bebas sebagai bukti kepemilikan file.
- Simpan metadata dan objek binary secara terpisah.

## 4. Batas keamanan

- Jangan menganggap `localStorage`, parameter URL, email yang diketik, atau elemen UI sebagai bukti identitas/otorisasi.
- Jangan menampilkan email privat pada halaman publik.
- Jangan menambahkan fallback demo untuk profil atau menyimpan perubahan profil di browser seolah-olah tersimpan di server.
- Pengguna hanya boleh mengakses profil miliknya sendiri; pengujian lintas akun wajib dilakukan di backend.
- GitHub Pages hanya menyajikan frontend statis dan tidak dapat menjadi tempat penyimpanan profil multi-pengguna yang aman.

## 5. Kriteria penerimaan Prompt 041

- [x] Audit halaman akun, login, registrasi, dan pembacaan profil.
- [x] Catat pemisahan data publik, privat, dan metadata operasional.
- [x] Tetapkan rancangan model profil berversi.
- [x] Dokumentasikan kontrak endpoint dan batas otorisasi.
- [ ] Backend `PATCH /api/v1/me` tersedia dan diuji.
- [ ] UI edit nama tampilan/deskripsi terhubung ke endpoint backend.
- [ ] Unggah avatar aman tersedia dan diuji.
- [ ] Uji akses lintas pengguna, validasi, audit log, dan tampilan responsif.

## 6. Keputusan tahap ini

Prompt 041 **belum boleh dinyatakan selesai atau aktif**. Audit dan kontrak teknis telah disiapkan, tetapi backend GALERI yang dapat diverifikasi belum tersedia pada repository ini. Karena itu, perubahan UI yang mengirim ke endpoint spekulatif atau menyimpan data profil secara lokal tidak dilakukan. Tahap implementasi UI akan dilanjutkan setelah backend mengonfirmasi kontrak di atas.

## 7. Pemeriksaan yang perlu dijalankan saat backend tersedia

1. Akun A dapat membaca dan memperbarui profil A.
2. Akun B tidak dapat membaca atau memperbarui profil A dengan mengganti ID, URL, atau payload.
3. Payload yang mencoba mengubah `id`, `email`, `role`, atau `quota_bytes` ditolak.
4. Nama tampilan dan bio di luar batas validasi ditolak.
5. Kegagalan jaringan tidak menampilkan pesan sukses palsu dan tidak menghilangkan data lama.
6. Perubahan profil tercatat pada audit log server.
