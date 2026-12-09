# PlanetBintang Galeri · Sistem 072–112

Setiap folder sistem memiliki 13 berkas. Runtime membaca nomor folder `sistem-NNN` dan menentukan nama serta deskripsi menu dari katalog internal `app.js`.

## Fitur
- Antarmuka responsif putih-biru.
- Tambah, cari, dan hapus catatan.
- Penyimpanan lokal terisolasi per nomor menu.
- Ekspor CSV.
- Indikator status penyimpanan.

## Batasan keamanan
Penyimpanan browser bukan database server. Login, izin akses, sinkronisasi, dan proses AI jarak jauh memerlukan backend serta autentikasi. Paket ini tidak mengklaim fitur server aktif.

## Pemeliharaan
Pertahankan nomor folder dan 13 nama berkas. Perubahan struktur data harus disertai migrasi skema AIREBER dan pengujian. Jangan menimpa data menu lain; setiap menu memakai kunci penyimpanan berbeda.
