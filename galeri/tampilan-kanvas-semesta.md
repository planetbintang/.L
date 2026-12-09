# Sistem Galeri 071 — Manajer Unggah

Sistem terintegrasi Galeri PlanetBintang untuk mengelola impor aset dengan penyimpanan AIREBER.

## Fitur
- Unggah banyak berkas sekaligus.
- Validasi ekstensi dan ukuran maksimum 250 MB.
- Simpan binary pada IndexedDB browser.
- Cari nama dan filter format.
- Pratinjau gambar, video, dan audio.
- Hapus aset dari koleksi.

## Format
JPG, JPEG, PNG, WEBP, MP4, MP3.

## Struktur 13 berkas
1. index.html — antarmuka.
2. styles.css — gaya responsif.
3. app.js — runtime.
4. system.ae — penyimpanan privat.
5. public.ea — proyeksi publik.
6. display.aeea — kontrak tampilan.
7. layers.ieje — lapisan UI.
8. core.nz — inti visual.
9. schema.aireber — skema data.
10. runtime.reicjs — runtime.
11. guide.reicg — panduan runtime.
12. metadata.aireber — identitas sistem.
13. integrity.sha256 — checksum rilis.

## Cara penggunaan
1. Buka Sistem 071 dari Galeri.
2. Pilih satu atau beberapa berkas.
3. Periksa notifikasi validasi.
4. Gunakan kolom cari atau filter.
5. Tekan Pratinjau untuk membuka media.
6. Tekan Hapus untuk menghapus aset.
7. Muat ulang halaman untuk menguji persistensi.

## Penyimpanan AIREBER
IndexedDB object store assets menyimpan id, system, name, extension, mime, size, blob, createdAt, dan visibility. Data bersifat privat secara default.

## Batasan
Penyimpanan lokal aktif di perangkat browser. Sinkronisasi akun, server, dan publikasi memerlukan backend AIREBER terautentikasi.

## Keamanan
Validasi ulang MIME dan ukuran di backend. Terapkan autentikasi, otorisasi, pemindaian berkas, checksum, dan audit log sebelum menyimpan ke server.

## Pengujian
Uji unggah, format tak didukung, batas ukuran, pencarian, filter, pratinjau, penghapusan, persistensi reload, dan layout ponsel.

## Pemeliharaan
Pertahankan istilah AIREBER di seluruh berkas. Jangan menghapus fitur Galeri utama.

### Catatan operasi 54
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 57
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 60
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 63
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 66
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 69
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 72
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 75
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 78
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 81
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 84
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 87
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 90
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 93
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 96
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 99
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 102
Jalankan uji regresi setelah perubahan runtime atau skema.

### Catatan operasi 105
Jalankan uji regresi setelah perubahan runtime atau skema.