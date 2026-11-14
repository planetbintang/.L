# Matriks Peran dan Izin AIREBER

Status: fondasi RBAC diterapkan pada API anggota; belum merupakan sistem permission granular untuk seluruh modul AIREBER.

## Peran saat ini

| Peran | Sumber penetapan | Hak yang terverifikasi |
|---|---|---|
| `member` | Default registrasi | Mengakses profil, pengaturan, file, dan penggunaan milik sendiri |
| `admin` | Email yang cocok dengan `AIREBER_ADMIN_EMAILS` saat registrasi | Hak anggota sendiri ditambah membaca daftar anggota dan mengelola paket/status anggota |

Tidak ada endpoint publik untuk mengirim `role=admin`. Role ditentukan server ketika registrasi berdasarkan allowlist environment `AIREBER_ADMIN_EMAILS`; jangan menyimpan allowlist sebagai nilai frontend atau mengirimkannya ke browser.

## Permission yang diberlakukan server

API menggunakan matriks `ROLE_PERMISSIONS` dan fungsi `hasPermission(role, permission)`:

| Permission | member | admin | Endpoint |
|---|---:|---:|---|
| `members:read` | Ditolak | Diizinkan | `GET /api/account?action=members` |
| `members:manage` | Ditolak | Diizinkan | `POST update-member` |

Pemeriksaan dilakukan di server setelah sesi tervalidasi. Menyembunyikan tombol di UI bukan kontrol akses dan tidak menggantikan pemeriksaan server.

## Batas pengelolaan anggota

- Endpoint `update-member` hanya menerima ID anggota, paket, dan status.
- Role tidak dapat diubah melalui endpoint tersebut.
- Paket dibatasi pada `free`, `creator`, `pro`, dan `enterprise`.
- Status dibatasi pada `active` dan `suspended`.
- Setiap perubahan mencatat audit `ADMIN_UPDATE_MEMBER`.
- Pengguna biasa tidak boleh membaca daftar anggota atau menjalankan perubahan anggota.
- Penetapan admin dilakukan di server melalui allowlist environment saat registrasi, bukan melalui request klien.

## Pengamanan lanjutan sebelum produksi

1. Terapkan MFA atau autentikasi kuat untuk akun admin.
2. Tambahkan role pemilik/super-admin terpisah jika diperlukan untuk mengelola administrator.
3. Terapkan permission granular untuk billing, file, konfigurasi, publikasi, dan audit.
4. Tambahkan pembatasan laju login dan perlindungan brute-force.
5. Tinjau CSRF, cookie sesi, rotasi token, dan penghapusan sesi.
6. Tambahkan pengujian integrasi lintas peran dan uji IDOR untuk setiap endpoint data.
7. Pastikan audit mencatat aktor, target, perubahan sebelum/sesudah, waktu, dan hasil tanpa merekam rahasia.
8. Buat prosedur pencabutan akses admin dan pemulihan akses darurat yang diaudit.

## Uji penerimaan Prompt 207

- [ ] Member A meminta `action=members`: API mengembalikan 403.
- [ ] Member A mengirim `update-member`: API mengembalikan 403 dan tidak ada data yang berubah.
- [ ] Admin meminta `action=members`: hanya metadata anggota yang diizinkan dikembalikan; hash/salt tidak boleh muncul.
- [ ] Admin mengubah paket/status anggota: nilai valid tersimpan dan audit tercatat.
- [ ] Admin mengirim role tidak dikenal atau paket/status di luar allowlist: API menolak.
- [ ] Pengguna tidak dapat menaikkan role dengan menambahkan properti `role` pada payload profil atau registrasi.
- [ ] Sesi kedaluwarsa atau dicabut tidak dapat memakai permission admin.
- [ ] Akses anggota tetap terisolasi untuk profil, file, pengaturan, dan riwayat miliknya.

Dokumen ini menjelaskan kontrol yang ditemukan pada source code dan skenario yang wajib diuji. Checklist belum dianggap lulus sebelum pengujian benar-benar dijalankan.
