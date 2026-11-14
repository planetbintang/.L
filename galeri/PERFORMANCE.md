# GALERI — Kinerja dan optimasi aset (Prompt 085)

## Baseline source audit

Audit statis branch pengembangan sebelum perubahan:
- Dokumen HTML: sekitar 96.5 KB teks.
- JavaScript inline: sekitar 31.8 KB.
- CSS inline: sekitar 43.0 KB.
- 12 elemen gambar statis ditemukan; sebagian telah memakai lazy loading.
- Gambar feed publik dibuat saat runtime dan memakai `loading=lazy`; video memakai `preload=metadata`.
- Tidak ditemukan konfigurasi preconnect atau font eksternal eksplisit.
- Halaman menggunakan GitHub Pages; repository tidak dapat menetapkan cache headers HTTP per-path melalui HTML.

## Perubahan yang diterapkan

- Semua 12 elemen `img` statis diberi `loading="lazy"` dan `decoding="async"`.
- Gambar feed dinamis tetap lazy-loaded; video feed tetap metadata-only.
- Tidak menambahkan preconnect spekulatif, font eksternal, atau dependency baru.
- Tidak mengubah CSS/JS menjadi bundle terpisah karena halaman masih berupa HTML statis dan pemecahan tanpa build pipeline dapat merusak urutan inisialisasi.
- Rasio media kartu sudah ditentukan lewat CSS; dimensi intrinsik gambar belum ditetapkan karena metadata dimensi tiap aset belum diaudit.

## Budget regresi sumber

Pemeriksaan statis menetapkan batas awal konservatif:
- HTML maksimal 110.000 karakter.
- JavaScript inline maksimal 40.000 karakter.
- CSS inline maksimal 50.000 karakter.
- Setiap gambar statis wajib lazy-load dan asynchronous decode.
Batas ini adalah regression guard sumber, bukan pengukuran ukuran transfer terkompresi atau performa runtime.

## Batas platform dan pekerjaan lanjutan

GitHub Pages tidak memberi kontrol cache headers per aset dari file HTML. Cache policy, Brotli/Gzip, immutable asset fingerprinting, dan header `Cache-Control` perlu diatur pada CDN/hosting yang mendukung konfigurasi header. Responsive image variants (`srcset`/`sizes`) memerlukan turunan gambar yang benar-benar tersedia; jangan menunjuk file yang belum dibuat. Code splitting dan pagination/virtualisasi perlu profiling serta perubahan UI tersendiri.

Core Web Vitals (LCP, INP, CLS), Lighthouse, network waterfall, dan profiling harus diukur di browser pada perangkat nyata/representatif. Tidak ada skor atau peningkatan runtime yang diklaim dalam pemeriksaan source-only ini.

## Status

Implementasi sumber dan regression budget tersedia di branch pengembangan. Belum ada perubahan produksi atau deployment. Backend dan CDN tidak diaktifkan oleh perubahan ini.
