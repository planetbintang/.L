# PlanetBintang Gallery 048–053

Paket ini menambahkan enam sistem galeri yang dapat dijalankan langsung di browser. Paket berada di bawah `galeri/048-053/` agar kompatibel dengan struktur folder galeri yang sudah dipakai situs.

## Sistem

- 48: Koleksi Visual — Pustaka gambar dengan pencarian, kategori, favorit, dan tampilan detail. (48-koleksi-visual/)
- 49: Album Dinamis — Pengelompokan gambar ke album lokal dengan filter dan pengelolaan koleksi. (49-album-dinamis/)
- 50: Penanda Metadata — Penandaan gambar, kata kunci, catatan, dan pencarian metadata. (50-penanda-metadata/)
- 51: Favorit & Kurasi — Kurasi favorit, daftar pilihan, dan penghapusan item lokal. (51-favorit-kurasi/)
- 52: Tampilan Slideshow — Mode presentasi gambar otomatis dengan kontrol navigasi. (52-slideshow-visual/)
- 53: Impor & Ekspor — Impor gambar dari perangkat dan ekspor daftar metadata koleksi. (53-impor-ekspor/)

## 13 jenis berkas per sistem

`index.html`, `gallery.css`, `gallery.js`, `PANDUAN-*.md`, `system.ae`, `system.ea`, `system.aeea`, `system.ieje`, `system.nz`, `system.aireber`, `system.catalog`, `system.policy`, `system.registry`.

Setiap sistem memiliki tepat 13 berkas berbeda. Semua deklarasi sistem berupa teks biasa; tidak ada ekstensi `.json`. AIREBER digunakan sebagai skema metadata.

## Fungsi nyata

Pencarian, filter kategori, pemilihan gambar lokal, pratinjau, favorit, slideshow, ekspor metadata AIREBER, dan penghapusan data lokal berjalan di browser. Gambar repositori dibaca sebagai aset statis dari folder induk `galeri/`.

## Batas sinkronisasi

Upload dari perangkat disimpan pada localStorage browser, bukan dikirim ke GitHub atau server. Sinkronisasi lintas perangkat memerlukan backend terautentikasi dan tidak diklaim aktif oleh paket statis ini.