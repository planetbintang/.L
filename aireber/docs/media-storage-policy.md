# Kebijakan Media dan Penyimpanan Berkas AIREBER

Status: alur penyimpanan teks berbasis database tersedia melalui API akun; unggahan binary ke object storage belum ditemukan pada implementasi yang diaudit.

## Alur yang sudah ada

- `GET /api/account?action=files` mengambil file milik sesi yang sedang aktif saja.
- `POST /api/account` dengan `action=save-file` membutuhkan sesi valid; `userId` diambil dari sesi server.
- `safePath` menolak segmen `.`, `..`, karakter kontrol, path kosong, dan membatasi penyimpanan pada prefix `aireber/`.
- Ukuran konten dihitung sebagai UTF-8 bytes dan dibatasi maksimal 5 MiB.
- Penyimpanan memakai unique key gabungan `userId + path`; file milik pengguna lain tidak tertimpa.
- `delete-file` memeriksa pasangan ID file dan user ID dari sesi sebelum menghapus.
- Aktivitas simpan/hapus dicatat pada audit trail pengguna.

## Perubahan Prompt 209

- Nama file dibersihkan dari karakter kontrol, slash, dan backslash serta menolak nama kosong, `.`, dan `..`.
- MIME type diperiksa formatnya; nilai yang tidak valid diturunkan menjadi `application/octet-stream`.
- Checksum SHA-256 dihitung dari konten UTF-8 di server.
- Metadata checksum disimpan sebagai `metadata.checksum = { algorithm: "sha256", value: ... }`.
- Audit `SAVE_FILE` menyertakan ukuran dan checksum, bukan isi file.

## Batasan penting

- Ini adalah penyimpanan konten teks dalam PostgreSQL, bukan layanan unggah media binary.
- Tidak ada object storage, signed URL, pemindaian malware, thumbnail, atau pipeline konversi media yang terverifikasi.
- Field MIME masih merupakan metadata deklaratif; validasi format MIME bukan pemeriksaan magic bytes.
- Checksum membuktikan sidik jari konten pada saat simpan, tetapi belum diverifikasi ulang saat baca.
- Belum ada kebijakan retensi, versioning, soft-delete, atau pemulihan versi lama.
- API filesystem generik `/api/filesystem` memiliki aksi create/update/delete pada tabel `fs_nodes` tanpa pemeriksaan sesi yang terlihat di handler yang diaudit. Jangan gunakan endpoint itu untuk data privat/produksi sebelum aksesnya diamankan.
- `localStorage` workspace File Manager bersifat lokal pada browser dan bukan backup server.

## Rekomendasi sebelum media binary produksi

1. Gunakan object storage privat dan bucket terpisah per lingkungan.
2. Buat upload session terikat pada user ID server, batas ukuran, dan masa berlaku singkat.
3. Verifikasi signature file/magic bytes, bukan hanya ekstensi atau MIME dari klien.
4. Simpan checksum, ukuran, MIME hasil deteksi, object key, dan status pemindaian.
5. Lakukan pemindaian malware sebelum file dapat diunduh atau dipublikasikan.
6. Gunakan signed URL berumur pendek untuk akses privat.
7. Terapkan kuota per akun dan rate limit.
8. Tambahkan soft-delete, versioning, retensi, serta uji restore.
9. Pastikan setiap endpoint file memverifikasi sesi dan kepemilikan pada server.
10. Jangan mengembalikan konten privat atau metadata sensitif pada daftar publik.

## Uji penerimaan

- [ ] Tanpa sesi, `files`, `save-file`, dan `delete-file` ditolak.
- [ ] Pengguna A tidak dapat membaca atau menghapus file pengguna B.
- [ ] Path dengan `..`, slash ganda, karakter kontrol, dan prefix di luar `aireber/` ditolak.
- [ ] Nama file kosong, separator, atau karakter kontrol ditolak/dibersihkan.
- [ ] Konten tepat pada batas 5 MiB diterima dan konten di atas batas ditolak.
- [ ] Checksum SHA-256 sama dengan hasil hitung independen untuk konten uji.
- [ ] MIME malformed berubah menjadi `application/octet-stream`.
- [ ] Save ulang path milik pengguna yang sama memperbarui file yang tepat.
- [ ] Penghapusan menghasilkan audit dan tidak memengaruhi file pengguna lain.
- [ ] Kegagalan database tidak menghasilkan respons sukses palsu.

Checklist ini adalah skenario yang wajib dijalankan; belum dinyatakan lulus hanya karena dokumentasi atau kode telah ditambahkan.
