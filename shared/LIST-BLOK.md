# Shared List Blok PlanetBintang

Komponen bersama:
- `list-blok.js`: memasang tombol **LIST BLOK** dan panel direktori pada halaman aplikasi.
- `list-blok.css`: gaya panel responsif.
- Data REIC dibaca langsung dari `scripts/html-reic-migration-manifest.txt`; daftar tidak disalin menjadi berkas duplikat.

## Integrasi halaman
Script bersama dimuat dari:
1. `index.html` — Beranda PlanetBintang
2. `osmedia/index.html` — OSMEDIA
3. `vendordomain/index.html` — VendorDomain
4. `vmdesktopreic/index.html` — VMDESKTOPREIC
5. `osmedia/recordin/index.html` — REIC Explorer
6. `dokumen/index.html` — Dokumen
7. `aireber/index.html` — Aireber
8. `galeri/index.html` — Galeri

## Inventaris
Snapshot manifest pada branch pengembangan berisi 17.857 jalur `.reic` unik. Katalog UI menampilkan 16.347 jalur setelah mengecualikan 1.510 jalur `osmediavm/` yang sebelumnya tidak dapat diverifikasi keberadaannya pada sampel pemeriksaan. Katalog memuat nama/jalur dan URL langsung untuk setiap entri yang ditampilkan.

## Perilaku
- Tombol tetap di kanan bawah dan membuka panel List Blok.
- Filter: Semua, Aplikasi, Komponen REIC.
- Pencarian nama dan jalur, paginasi 100 item, tautan buka, serta salin URL.
- Delapan aplikasi utama memakai URL dasar `https://planetbintang.github.io/.L/`.
- Jumlah diturunkan dari manifest yang berhasil dimuat, bukan angka hard-coded.

## Catatan hosting
Halaman masih menggunakan GitHub Pages statis. Link membuka file berdasarkan jalur manifest; ketersediaan setiap berkas perlu dipastikan oleh deployment dan server Pages. Sinkronisasi data lintas perangkat atau operasi backend tidak dibuat oleh komponen direktori ini.
