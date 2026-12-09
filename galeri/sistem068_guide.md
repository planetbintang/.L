# Sistem Galeri 68 — KOLEKSI SUARA

Sistem terintegrasi Galeri PlanetBintang dengan penyimpanan lokal AIREBER.
Koleksi rekaman suara, narasi, dialog, dan voice-over.

## Fungsi
- Unggah aset dan validasi format allowlist.
- Simpan binary pada IndexedDB browser.
- Cari nama aset dan filter format.
- Pratinjau gambar, video, dan audio.
- Hapus aset dan muat ulang koleksi.

## Format
wav, mp3, ogg, m4a, flac

## Berkas
1. index.html — antarmuka.
2. styles.css — gaya responsif.
3. app.js — runtime.
4. system.ae — penyimpanan privat.
5. public.ea — proyeksi publik.
6. display.aeea — komponen tampilan.
7. layers.ieje — susunan lapisan.
8. core.nz — inti visual.
9. schema.aireber — skema data.
10. runtime.reicjs — konfigurasi runtime.
11. guide.reicg — panduan.
12. metadata.aireber — metadata sistem.
13. integrity.sha256 — checksum rilis.

## Cara menggunakan
1. Buka halaman sistem dari galeri utama.
2. Pilih berkas yang sesuai format.
3. Periksa notifikasi impor.
4. Cari atau filter aset.
5. Buka pratinjau.
6. Hapus aset yang tidak diperlukan.
7. Muat ulang halaman untuk memeriksa persistensi.

## AIREBER
Database browser menggunakan object store assets dengan key id. Setiap record memuat system, name, extension, mime, size, blob, createdAt, dan visibility. Status privat adalah nilai awal.

## Batasan
Penyimpanan IndexedDB aktif di perangkat browser. Sinkronisasi akun, server, dan publikasi memerlukan backend AIREBER terautentikasi. Jangan mengklaim sinkronisasi server tanpa backend.

## Keamanan
- Validasi ulang MIME dan ukuran di backend.
- Terapkan autentikasi dan otorisasi pemilik.
- Jangan tampilkan aset privat tanpa izin.
- Simpan checksum dan audit log pada server.

## Pengujian
- Halaman termuat tanpa kesalahan.
- IndexedDB terbuka dan dapat dibaca.
- Format tak dikenal ditolak.
- Pencarian dan filter berfungsi.
- Pratinjau terbuka dan tertutup.
- Penghapusan memperbarui daftar.
- Data bertahan setelah reload.
- Layout responsif di ponsel.

## Pemeliharaan
Pertahankan identitas AIREBER pada seluruh berkas. Uji ulang unggah, persistensi, pratinjau, dan penghapusan sebelum rilis.

### Catatan operasi 64
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 67
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 70
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 73
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 76
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 79
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 82
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 85
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 88
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 91
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 94
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 97
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 100
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.

### Catatan operasi 103
Uji fungsi terkait dan periksa konsol browser sebelum mengaktifkan rilis produksi.