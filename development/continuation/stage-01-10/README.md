# PlanetBintang — Tahap 01–10

Paket ini menerapkan fondasi visual tahap 01–10 secara bertahap dan non-destruktif. Seluruh stylesheet dihubungkan dari `index.html` setelah stylesheet lama agar aturan baru menjadi lapisan penyelarasan, bukan pengganti modul yang sudah ada.

## Isi
- `manifest.json`: inventaris tahap, urutan muat, dan cakupan.
- `tokens.css`: token warna, tipografi, garis, dan permukaan.
- `layout.css`: lebar konten, grid, dan jarak dasar.
- `header.css`: header responsif.
- `navigation.css`: navigasi utama dan status aktif.
- `sidebar.css`: sidebar adaptif.
- `typography.css`: hierarki teks.
- `surfaces.css`: panel dan tekstur halus.
- `responsive.css`: penyesuaian tablet dan ponsel.

## Prinsip integrasi
- Tidak menghapus atau mengganti komponen lama.
- Selector dibatasi pada elemen dan kelas yang sudah lazim dipakai; aturan menggunakan fallback.
- Warna dasar putih dan biru terang; tidak menjadikan navy sebagai latar dominan.
- Hormati `prefers-reduced-motion`.
- Paket ini hanya menerapkan lapisan tampilan; tidak mengklaim perubahan backend atau deployment.
- Uji visual pada desktop dan ponsel sebelum menandai pekerjaan selesai.
