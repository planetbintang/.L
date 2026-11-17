# OS MEDIA — Katalog 15.000+ Komponen REIC

## Sumber komponen yang sudah tersedia

OS MEDIA mengintegrasikan katalog yang sudah ada pada:

- `recordin/components/manifest.json` — indeks utama, skema `planetbintang.osmedia.reic-components.v1`.
- `recordin/components/manifest-parts/part-01.json` sampai `part-15.json` — 15 shard katalog.
- `recordin/components/reic-xxxxx-.../` — direktori sumber tiap komponen.

Manifest menetapkan total **15.000 komponen**. Setiap entri memetakan ID, judul, kelompok, dan jalur berkas `.reic`, `.css`, dan `.js`. Pohon repository berisi 15.000 berkas untuk tiap ekstensi tersebut, total 45.000 berkas pendamping komponen.

## Cara pemuatan

1. Halaman utama `osmedia/index.html` memuat `recordin/components/manifest.json`.
2. `osmedia/index.js` mengambil 15 shard manifest, memvalidasi ID unik dan total, lalu menyajikan pencarian, filter kelompok, dan halaman hasil bertahap.
3. Tombol **Buka Modul** menuju `recordin/index.html` dengan path sumber komponen.
4. Explorer memuat definisi REIC, membaca metadata `style:` dan `script:`, lalu menampilkan pratinjau dalam iframe terisolasi dan tab sumber.
5. Konfigurasi Explorer disimpan secara lokal di browser. Integrasi server atau penyimpanan lintas perangkat tidak diasumsikan aktif.

## Filter katalog

- **150 Unggulan** — 150 entri pertama untuk akses cepat.
- **1.500 REIC** — 1.500 entri pertama.
- **15.000+ REIC** — seluruh katalog manifest.
- Filter kelompok dan pencarian mempersempit hasil; tombol tampilkan berikutnya memuat kartu katalog secara bertahap.

## Batas runtime dan keamanan

REIC adalah format deklaratif proyek, bukan format yang dijalankan browser secara native. Explorer menampilkan pratinjau HTML dalam iframe dengan sandbox `allow-forms allow-scripts`; kode tidak dijalankan di halaman utama. GitHub Pages hanya menyediakan file statis. Database, autentikasi, antrean pekerjaan, dan layanan provider memerlukan backend terpisah yang dikonfigurasi dan diamankan secara eksplisit.

Katalog ini menggunakan sumber yang telah ada. Integrasi tidak menggandakan atau menghasilkan ulang 15.000 komponen.
