# Pedoman Layout Halaman Utama PlanetBintang

Dokumen ini menjadi acuan implementasi Prompt 006–010 dan perubahan halaman utama berikutnya.

## 1. Hierarki konten
1. Header: identitas, pencarian, dan menu utama.
2. Hero: satu pesan utama, ringkasan fungsi, dan maksimal dua tindakan utama.
3. Konten prioritas: ringkasan sistem, media/identitas, pencarian, dan tautan layanan.
4. Konten pendukung: katalog dan informasi tambahan ditempatkan setelah kebutuhan utama.
5. Footer: informasi situs dan tautan bantuan.

Jangan menghapus modul yang memiliki fungsi atau konten penting hanya demi mengurangi panjang halaman. Hapus dekorasi berulang, bukan informasi atau alur kerja.

## 2. Hero
- Gunakan satu judul utama yang jelas dan tidak lebih dari dua baris pada desktop bila memungkinkan.
- Deskripsi menjelaskan fungsi halaman secara langsung.
- Tampilkan maksimal dua CTA utama dengan label tindakan yang jelas.
- Logo berfungsi sebagai identitas visual, bukan sebagai pengganti navigasi.
- Gunakan tekstur titik halus; hindari bingkai ganda, grid dekoratif yang berat, dan ornamen yang bersaing dengan judul.

## 3. Sistem ukuran dan jarak
- Lebar konten desktop maksimum: 1680px.
- Padding horizontal: 12–30px, menyesuaikan lebar layar.
- Jarak antarseksi: gunakan token `--pb-space-section`.
- Tinggi minimum kontrol interaktif: 44px.
- Gunakan satu skala tipografi dan hindari ukuran font yang berubah tanpa alasan hierarki.

## 4. Responsivitas
- Desktop: header dan navigasi mendahulukan keterbacaan; grid konten mengikuti kebutuhan informasi.
- Tablet: kurangi kolom sebelum mengecilkan teks secara berlebihan.
- Mobile: susun hero satu kolom, CTA selebar kontainer, dan menu horizontal yang dapat digulir.
- Hindari scroll horizontal pada halaman; hanya area navigasi atau tabel yang boleh memiliki scroll horizontal terkontrol.

## 5. Status interaksi
- Hover memberi umpan balik visual yang ringan.
- Focus-visible harus terlihat jelas untuk navigasi keyboard.
- Menu aktif dan dropdown terbuka harus memiliki status visual yang berbeda.
- Kontrol disabled tidak boleh tampak dapat digunakan.
- Hormati preferensi `prefers-reduced-motion`.

## 6. Navigasi dan rute
- Tautan menu langsung harus memiliki target file atau `index.html` yang tersedia.
- Tautan hash yang dikelola router harus memiliki atribut `data-system-route` atau kontrak routing yang terdokumentasi.
- Tautan hash biasa harus memiliki elemen target dengan ID yang cocok.
- Jangan menyamakan keberadaan file dengan keberhasilan runtime; uji halaman setelah deployment.

## 7. Dekorasi
- Prioritaskan satu aksen dekoratif per area.
- Pertahankan logo, identitas media, dan elemen yang memiliki makna fungsional.
- Hindari blok animasi atau kartu dekoratif berulang yang tidak membantu pengguna menyelesaikan tugas.
- Pastikan latar tidak mengurangi kontras teks.

## 8. Checklist sebelum rilis
- [ ] Header, hero, dan menu diuji pada desktop dan mobile.
- [ ] Semua tautan langsung mengarah ke file/rute yang tersedia.
- [ ] Tautan hash router memiliki handler dan target rute yang dikenal.
- [ ] Fokus keyboard terlihat dan urutan tab masuk akal.
- [ ] Tidak ada error konsol atau aset utama yang gagal dimuat.
- [ ] Konten penting tetap ada; hanya dekorasi berulang yang dikurangi.
- [ ] GitHub Pages diuji setelah workflow deployment untuk commit yang tepat berhasil.


## Catatan implementasi Prompt 006–010

Status pekerjaan pada branch `work/prompts-001-005-homepage`:

- **006 — Hero:** hierarki judul, deskripsi, metadata, dan dua CTA dipertahankan; lebar teks dan susunan mobile diperjelas.
- **007 — Dekorasi:** empat kartu dekoratif PlanetBintang/Galaxy/Alamsemesta/Listrikmagnet pada bagian `provider-matrix` dihapus. Modul informatif lain, termasuk identitas RPB dan Media Partner, tetap dipertahankan.
- **008 — Interaksi:** status hover, focus-visible, menu aktif, dropdown terbuka, kontrol disabled, dan reduced-motion diseragamkan.
- **009 — Navigasi:** pemeriksaan statis dilakukan pada tautan langsung yang ditemukan di halaman utama. Direktori utama diperiksa memiliki `index.html`; tautan hash diperiksa terhadap ID halaman atau kontrak `data-system-route` pada `system-navigation.js`. Rute bertingkat File Manager, Workspace, Platform, Control Center, AirCloud, dan Enterprise diproses oleh router, bukan oleh elemen ID HTML biasa.
- **010 — Layout:** token lebar konten, jarak antarseksi, tinggi kontrol, dan aturan responsif dipusatkan pada `homepage-development-006-010.css`.

### Batas verifikasi

Pemeriksaan ini merupakan audit statis terhadap sumber pada branch kerja. Belum membuktikan perilaku browser, keberhasilan pemuatan setiap aset eksternal, atau status publikasi GitHub Pages. Uji visual desktop/mobile dan pemeriksaan runtime tetap wajib sebelum PR digabungkan.
