# PlanetBintang REIC — desain halaman utama

## Tujuan
Menjadikan `reic/` sebagai antarmuka utama `.L/` dengan komposisi dashboard sesuai rancangan PlanetBintang REIC.

## Komposisi
1. Header identitas PlanetBintang dan navigasi: HUB, SHELL, PENGATURAN, PERPUSTAKAAN, ENTERPRISE, CARI, OS MEDIA VM, AIREBER, VENDORDOMAIN, HARGA DAN PEMBAYARAN, REIC DOKUMEN, DESAIN, HOSTING, VMDESKTOPREIC.
2. Hero utama dengan judul, deskripsi, dan pencarian global.
3. Ringkasan metrik aplikasi, tahap, komponen, kelompok, dan sistem inti.
4. Peluncur aplikasi berbentuk kotak.
5. Empat panel informasi: Informasi Sistem, Status & Aktivitas, Fitur Unggulan, Tentang PlanetBintang.
6. Katalog 50 sistem inti, generator REIC, antrean pembangunan, dan registri tahap tetap dipertahankan.
7. Footer dengan tautan sumber dan informasi platform.

## Sistem berkas
- `index.html`: pintu masuk `.L/` yang mengarahkan ke `reic/`.
- `reic/index.html`: struktur halaman dan navigasi.
- `reic/system.reicss`: tema, tekstur gradasi botani, panel kaca, tata letak responsif.
- `reic/runtime.reicjs`: loader manifest, katalog, generator, dan antrean.
- `reic/system.reic`: manifest aplikasi dan tahapan.
- `reic/catalog.reicdb`: registri komponen, sistem inti, dan tahapan.
- `reic/generator.reicg`: profil generator komponen.
- `reic/README.md`: dokumentasi sistem dan batas operasional.

## Prinsip implementasi
- Pertahankan modul, ID elemen, dan fungsi runtime yang sudah ada.
- Semua status backend/deployment harus bersumber dari pemeriksaan nyata.
- Jangan menyatakan antrean sesi browser sebagai antrean server persisten.
- Navigasi dan kartu hanya mengarah ke rute modul yang tersedia.
- Tata letak menyesuaikan desktop, tablet, dan ponsel.
