# DNS Management 076–100

Modul ini menambahkan 25 menu operasional DNS dan tepat 10 berkas sistem per menu (250 berkas): 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.

## Jalankan
Buka `index.html` melalui VendorDomain pada GitHub Pages. Navigasi kiri membuka 25 workspace. Draft record/zona dan audit disimpan pada localStorage browser. Ekspor/impor JSON tersedia untuk backup.

## Batas layanan
- DNS Lookup memakai Cloudflare DNS-over-HTTPS untuk query baca-saja.
- DNS Propagation/Resolver memerlukan pemeriksaan lintas resolver sebelum status konsisten dapat dinyatakan.
- DNS Flush hanya membersihkan cache lookup lokal. Browser tidak dapat menghapus cache resolver ISP/publik.
- DNSSEC, forwarding, failover, monitoring berkelanjutan, dan perubahan record live perlu backend dan kredensial provider yang disimpan server-side.
- IANA menyediakan koordinasi root/TLD dan RDAP bootstrap; APNIC mengelola RDAP sumber daya IP/ASN, bukan pendaftaran domain; domain .id mengikuti registry/registrar resmi PANDI.
- Tidak ada API key, token, atau kredensial provider di frontend.

## Struktur tiap menu
Setiap folder `modules/NNN-slug/` berisi:
1. `01-module.reic` definisi fitur dan kontrak UI.
2. `02-layout.reic` komposisi panel dan layout.
3. `03-theme.reicss` token visual.
4. `04-components.reicss` gaya komponen.
5. `05-controller.reicjs` operasi modul.
6. `06-validator.reicjs` validasi domain/record.
7. `07-schema.reicdb` skema data.
8. `08-seed.reicdb` data awal kosong/draft.
9. `09-route.reicg` graph navigasi.
10. `10-workflow.reicg` alur kerja dan batas otorisasi.
