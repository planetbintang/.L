# Prompt 062 — Dashboard Terpadu

## Perubahan yang diterapkan
- Menambahkan rail navigasi kiri yang dapat diperluas dan diciutkan.
- Menyediakan pintasan ikon ke Beranda, Repositori, File Manager, Domain & DNS, Proyek, Analitik, Asisten AI, dan Pengaturan.
- Menghubungkan pintasan ke rute dashboard yang sudah ada melalui atribut `data-system-route`; tidak membuat modul tiruan.
- Menambahkan label aksesibel, status ekspansi ARIA, dan perilaku ciut otomatis setelah pemilihan rute pada layar kecil.
- Menambahkan CSS responsif dengan sudut persegi dan menjaga navigasi utama atas tetap tersedia.
- Menerapkan perubahan pada `index.reic` dan `index.html`; stylesheet bersama berada di `dashboard.css`.

## Batas implementasi
Kartu metrik, daftar repositori, dan panel sistem yang sudah ada dipertahankan agar tidak menggandakan informasi. Ringkasan aktivitas dan status backend tidak dibuat-buat: dashboard tetap menggunakan snapshot yang tersedia. Fitur yang memerlukan data aktivitas langsung perlu endpoint backend dan belum dianggap selesai oleh perubahan UI ini.

## Verifikasi
Perubahan dikomit ke branch `io`. Uji browser lintas perangkat, validasi interaksi seluruh rute, dan status deployment Pages masih perlu diverifikasi secara terpisah.

- Melengkapi grid kartu menu dan repositori: lima kolom pada layar sangat lebar, lalu turun bertahap menjadi empat/tiga/dua/satu kolom sesuai lebar layar.
- Ringkasan aktivitas commit langsung belum ditambahkan karena snapshot frontend saat ini tidak menyediakan feed aktivitas yang dapat diverifikasi; status snapshot dan inventaris yang tersedia tetap menjadi sumber status yang ditampilkan.
