# Arsitektur mesin VendorDomain REIC

1. **Main Display** menyajikan halaman promosi dan navigasi.
2. **Crawler** menyiapkan adapter sumber data; tidak melakukan crawling eksternal tanpa endpoint dan izin.
3. **Render** membentuk kartu mesin dan ringkasan katalog.
4. **Convert** menormalisasi masukan nama domain dan data harga.
5. **Runtime** menginisialisasi modul browser.
6. **Orchestrator** mengatur urutan proses dan status dependensi.
7. **Catalog / Pricing** menampilkan data indikatif.
8. **DNS / Security / API** menjadi batas integrasi backend.
9. **Validation / SEO / Export / Accessibility** menjaga mutu data, metadata, portabilitas, dan aksesibilitas.
