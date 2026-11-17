# SEO & Search Engine 276–300

- 25 menu workspace dengan 250 file fisik (10 per menu).
- Format per menu: 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, 2 REICG.
- UI: `index.html`, `seo.css`, `seo.js`; registry: `registry.json`.
- Draft lokal tersimpan pada browser. Bila sesi akun dan backend VendorDomain tersedia, draft disimpan melalui endpoint tenant `/api/reic-engine/records`.
- API memerlukan sesi autentikasi; viewer hanya dapat membaca. Role owner/admin/operator dapat menulis sesuai kebijakan backend.
- Live Search Console, keyword volumes, crawling lintas domain, indexing status, backlink discovery, dan competitor intelligence memerlukan integrasi provider server-side yang terverifikasi. UI tidak mengklaim data tersebut tersedia tanpa integrasi.
- IANA/APNIC/PANDI bukan penyedia data ranking SEO: registry domain dan sumber SEO adalah layanan yang berbeda.
