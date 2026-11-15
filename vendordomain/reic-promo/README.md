# PlanetBintang VendorDomain · REIC Promotion

Paket promosi 25 file untuk halaman VendorDomain yang ditautkan dari halaman utama REIC.

## Buka
- Promosi: `index.html`
- Daftar jenis domain dan harga: `../pricing/domains.html`
- Mesin REIC: `../reic-engine/`
- Portal VendorDomain: `../index.html`

## Lapisan
Main Display, Crawler, Render, Convert, Runtime, Orchestrator, Catalog, Pricing, DNS, Security, API, Validation, SEO, Export, Accessibility.

## Batas operasional
Frontend menampilkan katalog dan panduan. Ketersediaan registrar, harga real-time, checkout, penulisan DNS, dan provisioning memerlukan backend terautentikasi serta integrasi provider. Jangan menampilkan status transaksi atau ketersediaan yang belum diverifikasi.

## Struktur data
`system.reic` mendeskripsikan paket, `catalog.reicdb` menyimpan kelompok harga indikatif, dan `generator.reicg` mendeskripsikan keluaran komponen.
