# GALERI — Prompt 123: Moderasi dan Unggah Media

## Audit implementasi yang ditemukan
- Halaman publik berada di `galeri/index.html`; pusat admin berada di `galeri/admin.html`.
- Konfigurasi API publik berada di `galeri/api-config.js` dan endpoint default kosong.
- Admin sudah menggunakan endpoint API untuk registrasi, login, daftar media, unggah, antrean review, publish, tarik publikasi, arsip, soft-delete, restore, dan aktivitas.
- Kode admin menyediakan mode demo hanya-baca. Aksi mutasi tidak dijalankan pada mode demo.
- Tidak ditemukan bukti backend GALERI yang dapat diverifikasi dalam audit ini; endpoint dan otorisasi server belum dapat diuji.

## Perubahan Prompt 123
1. Menambahkan field teks alternatif wajib pada formulir unggah dan meneruskannya sebagai `altText` bersama metadata.
2. Menambahkan pratinjau lokal gambar/video sebelum upload dengan object URL browser.
3. Menambahkan pemeriksaan MIME sisi klien untuk menolak tipe selain image/video sebelum request upload.
4. Menambahkan konfirmasi sebelum aksi hapus dari tabel admin.
5. Mempertahankan status alur draft, review, published, archived, deleted, dan restore yang sudah ada.

## Batas keamanan
- Pemeriksaan MIME browser hanya membantu UX; bukan validasi keamanan. Backend tetap wajib memeriksa ekstensi, MIME, signature/magic bytes, ukuran, nama berkas, dan izin.
- Server wajib memastikan hanya role yang berwenang dapat review, publish, unpublish, archive, delete, dan restore. Menyembunyikan tombol pada UI bukan kontrol akses.
- Soft-delete dan audit trail harus benar-benar dijalankan di backend; UI tidak membuktikannya.
- Dukungan penyimpanan `altText` di skema/backend belum terverifikasi. Jika backend mengabaikan field tersebut, migrasi skema dan kontrak API diperlukan.
- Tidak mengaktifkan endpoint, membuat kredensial, mengubah data, atau mengklaim upload berhasil.

## Validasi
- Perubahan pada `galeri/admin.html` dibaca kembali dari branch fitur.
- Pemeriksaan statis mengonfirmasi field altText, payload metadata, MIME guard, pratinjau lokal, dan konfirmasi delete.
- Pengujian browser, endpoint API, otorisasi server, file signature, batas ukuran, dan alur end-to-end belum dijalankan karena backend GALERI tidak terkonfirmasi tersedia.
