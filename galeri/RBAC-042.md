# PROMPT 042 — Peran, Izin, dan Hak Akses (RBAC)

Status: **AUDIT SELESAI · KONTRAK OTORISASI DITETAPKAN · ENFORCEMENT BACKEND BELUM TERVERIFIKASI**

Branch kerja: `work/prompt-042-rbac`
Tahap sebelumnya: Prompt 041 — `galeri/PROFILE-041.md`

## 1. Inventarisasi implementasi saat ini

Audit pada `galeri/admin.html`, `galeri/index.html`, dan `galeri/api-config.js` menemukan:

- Admin UI meminta sesi melalui `GET /api/v1/admin/session`.
- Fungsi frontend `allowed(user)` menerima `is_admin === true`, `role === admin/editor`, atau array `roles` yang memuat admin/editor.
- UI membatasi beberapa tombol berdasarkan `admin.role === 'admin'`, tetapi tombol kirim draft/review ditampilkan lebih luas.
- Aksi konten menggunakan endpoint `/api/v1/admin/media/:id/:action`; upload memakai `/api/v1/admin/media`; aktivitas memakai `/api/v1/admin/activity`.
- Akun demo memiliki peran `demo` dan alur demo menonaktifkan kontrol mutasi pada halaman admin.
- Tidak ditemukan kode backend/middleware yang dapat diperiksa untuk membuktikan bahwa setiap endpoint memeriksa izin secara server-side.

Kesimpulan: pemeriksaan pada frontend hanya membantu pengalaman pengguna. Itu bukan kontrol keamanan. Enforcement backend untuk endpoint mutasi belum dapat dinyatakan tersedia.

## 2. Model otorisasi

Identitas pengguna dan peran harus disimpan terpisah. Satu pengguna memiliki ID stabil; penetapan peran merupakan record otorisasi yang hanya dapat diubah aktor berwenang.

Record penetapan peran yang disarankan:
- `user_id`: ID akun stabil.
- `role`: salah satu role terdaftar.
- `scope`: cakupan organisasi/ruang kerja bila kelak diperlukan.
- `granted_by`: ID pemberi hak.
- `granted_at`: waktu server.
- `revoked_by` dan `revoked_at`: metadata pencabutan.
- `reason`: alasan perubahan yang diwajibkan untuk perubahan sensitif.

Jangan menerima role dari form registrasi publik, localStorage, query string, atau payload profil pengguna.

## 3. Matriks izin minimum

Legenda: **Ya** = diizinkan; **Terbatas** = hanya sumber daya sendiri atau sesuai alur; **Tidak** = dilarang.

| Aksi | Owner | Admin | Editor | Reviewer | Viewer |
|---|---|---|---|---|---|
| Lihat konten terbit | Ya | Ya | Ya | Ya | Ya |
| Lihat draf privat | Ya | Ya | Terbatas | Terbatas sesuai antrean | Tidak |
| Buat/unggah draf | Ya | Ya | Ya | Tidak | Tidak |
| Ubah draf sendiri | Ya | Ya | Terbatas | Tidak | Tidak |
| Kirim draf untuk review | Ya | Ya | Ya | Tidak | Tidak |
| Setujui/tolak konten | Ya* | Ya* | Tidak | Ya | Tidak |
| Terbitkan konten disetujui | Ya | Ya | Tidak | Tidak | Tidak |
| Tarik/arsip/hapus konten | Ya | Ya | Tidak | Tidak | Tidak |
| Lihat aktivitas/audit | Ya | Ya | Tidak | Terbatas pada keputusan sendiri | Tidak |
| Kelola pengguna biasa | Ya | Terbatas | Tidak | Tidak | Tidak |
| Tetapkan/cabut role | Ya | Tidak** | Tidak | Tidak | Tidak |
| Kelola owner | Prosedur owner khusus | Tidak | Tidak | Tidak | Tidak |
| Ubah konfigurasi keamanan | Ya | Terbatas | Tidak | Tidak | Tidak |

* Untuk mencegah konflik kepentingan, konfigurasi produksi sebaiknya mensyaratkan reviewer yang berbeda dari pengunggah untuk persetujuan konten sendiri. Owner/admin hanya melakukan override dengan alasan dan audit eksplisit.

** Admin dapat mengelola akun operasional non-owner hanya bila owner mengaktifkan izin khusus; tidak dapat mengangkat owner atau mengubah role owner.

## 4. Definisi role dan prinsip least privilege

- **owner** — pemilik tertinggi; mengelola admin dan konfigurasi kritis. Perubahan role owner wajib prosedur khusus.
- **admin** — mengelola pengguna operasional dan konten; tidak dapat mengambil alih owner.
- **editor** — membuat dan memperbarui draf, lalu mengirimkannya untuk review; tidak dapat menyetujui atau menerbitkan.
- **reviewer** — membaca antrean review dan memberi keputusan moderasi; tidak dapat mengubah role atau menerbitkan langsung.
- **viewer** — hanya membaca konten yang memang tersedia untuknya.
- **demo** — role simulasi terpisah; tidak termasuk role produksi dan tidak mendapat izin mutasi.

Role tunggal menjadi default yang sederhana. Bila kelak dibutuhkan multi-role, gabungkan izin secara eksplisit di backend dan catat sumber setiap grant. Jangan menganggap array role dari klien sebagai otoritas.

## 5. Kontrak enforcement backend

Setiap endpoint harus melakukan autentikasi sesi, validasi CSRF untuk cookie session, pemeriksaan izin, pemeriksaan kepemilikan/scope, validasi input, dan audit sesuai aksi. Pemeriksaan harus dilakukan pada setiap request, bukan hanya saat halaman dibuka.

Peta aksi endpoint yang sudah terlihat pada frontend:
- `POST /api/v1/admin/media` — izin `media.create`.
- `POST /api/v1/admin/media/:id/review` — izin `media.submit_review`.
- `POST /api/v1/admin/media/:id/publish` — izin `media.publish` dan status harus sudah disetujui.
- `POST /api/v1/admin/media/:id/unpublish` — izin `media.withdraw`.
- `POST /api/v1/admin/media/:id/archive` — izin `media.archive`.
- `POST /api/v1/admin/media/:id/delete` — izin `media.delete` dengan konfirmasi dan audit.
- `POST /api/v1/admin/media/:id/restore` — izin `media.restore`.
- `GET /api/v1/admin/activity` — izin `audit.read`.

Endpoint penetapan role belum ditemukan pada frontend. Bila backend menambahkannya, gunakan kontrak terpisah seperti `GET /api/v1/admin/users` dan `PATCH /api/v1/admin/users/:id/roles`; jangan menganggap endpoint ini sudah ada. Perubahan role wajib diperiksa server, memerlukan alasan, dan dicatat sebelum respons sukses.

Gunakan respons konsisten: `401` untuk sesi tidak sah, `403` untuk izin tidak cukup, `404` untuk sumber daya yang tidak boleh diungkap keberadaannya, `409` untuk konflik status/owner terakhir, dan `422` untuk payload tidak valid.

## 6. Pengamanan perubahan role

- Konfirmasi ulang untuk grant/revoke admin, reviewer, dan owner.
- Wajibkan alasan perubahan dan tampilkan ringkasan role lama → role baru.
- Owner tidak boleh dihapus, diturunkan, atau dicabut aksesnya bila itu akan menghilangkan owner aktif terakhir.
- Operasi owner terakhir harus atomik/transactional di backend agar dua permintaan bersamaan tidak melewati pemeriksaan.
- Pemulihan akses admin dilakukan melalui prosedur break-glass terdokumentasi, autentikasi kuat, verifikasi kepemilikan, dan audit; tidak melalui query URL atau flag frontend.
- Notifikasi perubahan role dikirim hanya jika kanal notifikasi server telah dikonfigurasi.

## 7. Kriteria penerimaan dan pengujian

- [x] Inventarisasi role dan pemeriksaan frontend yang terlihat.
- [x] Matriks izin minimum untuk owner/admin/editor/reviewer/viewer.
- [x] Pisahkan identitas akun dari penetapan role.
- [x] Tetapkan kontrak enforcement dan audit server-side.
- [x] Dokumentasikan perlindungan owner terakhir dan pemulihan akses.
- [ ] Backend memeriksa izin pada seluruh endpoint baca/mutasi.
- [ ] Uji setiap role dengan akses positif dan negatif.
- [ ] Uji pemalsuan `role`, `roles`, dan `is_admin` pada payload klien.
- [ ] Uji IDOR dengan mengganti ID media/pengguna.
- [ ] Uji dua perubahan role owner secara bersamaan.
- [ ] Uji sesi kedaluwarsa, CSRF, dan pencabutan role saat sesi masih aktif.

## 8. Keputusan tahap ini

Prompt 042 **belum dapat dinyatakan selesai secara keamanan produksi** karena source backend dan middleware otorisasi tidak tersedia untuk diaudit. Dokumen ini menetapkan baseline implementasi dan mengidentifikasi bahwa kontrol frontend saat ini bukan pengganti enforcement server-side. Tidak ada endpoint role management spekulatif yang dipanggil, tidak ada akun/role yang diubah, dan tidak ada kredensial yang ditambahkan.
