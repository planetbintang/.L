# Kebijakan Profil Akun AIREBER

Status: implementasi parsial terverifikasi pada route `/account` dan `/api/account`.

## Data profil yang tersedia

| Field | Sumber | Dapat diedit pengguna | Paparan |
|---|---|---:|---|
| ID akun | Database `aireber_users.id` | Tidak | Hanya akun yang sedang login |
| Nama tampilan | `display_name` | Ya, maksimal 80 karakter | Profil akun |
| Email | `email` | Tidak melalui alur saat ini | Pemilik akun dan proses autentikasi |
| Peran | `role` | Tidak | Ditampilkan sebagai label; otorisasi tetap server-side |
| Status | `status` | Tidak | Ditampilkan pada konteks akun/admin |
| Waktu dibuat | `created_at` | Tidak | Ringkasan akun |
| Login terakhir | `last_login_at` | Tidak | Ringkasan akun |

## Kontrol yang sudah ada

- Endpoint `GET /api/account?action=me` mengembalikan objek `publicUser`, bukan hash atau salt kata sandi.
- Endpoint `POST update-profile` mengambil identitas pengguna dari sesi server dan hanya menerima nama tampilan.
- Pembaruan profil mencatat waktu `updatedAt` dan membuat entri audit `UPDATE_PROFILE`.
- Nilai nama dibersihkan dan dibatasi maksimal 80 karakter di server.
- Form profil memberi label pada input, mempertahankan email sebagai read-only, dan menampilkan ID akun tanpa menjadikannya input otoritatif.
- Status akun diperiksa saat sesi diverifikasi; akun nonaktif tidak mendapat sesi aktif.
- Halaman menampilkan tanggal pembuatan dan login terakhir bila tersedia.

## Batas yang belum diaktifkan

- Perubahan email belum tersedia. Jangan membuka edit email sebelum verifikasi alamat baru, token sekali pakai, kedaluwarsa, dan audit perubahan diterapkan.
- Alur pemulihan akun dan reset kata sandi belum dibuktikan oleh route ini.
- Penghapusan akun, ekspor data, dan kebijakan retensi memerlukan proses tersendiri.
- Tampilan profil publik belum didefinisikan; jangan mengekspos email, status internal, atau metadata sesi ke halaman publik.
- Keamanan sesi browser perlu ditinjau terpisah. Token saat ini juga disimpan oleh UI pada localStorage; cookie HttpOnly yang disetel API belum menjadi satu-satunya mekanisme autentikasi.

## Uji penerimaan Prompt 206

1. Login sebagai anggota A; pastikan `GET me` hanya mengembalikan profil A.
2. Kirim `update-profile` dengan nama Unicode dan karakter khusus yang valid; pastikan tersimpan tanpa merusak tampilan.
3. Kirim nama kosong dan nama lebih dari 80 karakter; server harus menolak atau membatasi sesuai validasi yang terdokumentasi.
4. Sertakan `role`, `status`, `email`, atau `id` palsu pada payload; pastikan nilai tersebut tidak mengubah identitas atau hak akses.
5. Login sebagai anggota B; pastikan B tidak dapat membaca atau mengubah profil A.
6. Periksa respons API dan pastikan `passwordHash`, `passwordSalt`, token, dan data sesi tidak pernah dikembalikan.
7. Pastikan perubahan nama menghasilkan audit `UPDATE_PROFILE` dan timestamp pembaruan.
8. Uji nama panjang, emoji, aksara non-Latin, serta tampilan pada lebar ponsel.
9. Pastikan email tetap read-only sampai alur verifikasi email tersedia.

## Perintah pemeriksaan

Jalankan dari direktori `aireber`:

```bash
npm run typecheck
npm test -- --run
```

Jika salah satu script belum tersedia di `package.json`, catat sebagai blocker dan jangan mengklaim uji tersebut lulus. Dokumen ini bukan bukti bahwa skenario integrasi di atas sudah dijalankan.
