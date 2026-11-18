# Billing & Payment 351–375

Workspace operasional 25 menu menggunakan sesi member Portal VendorDomain dan API PostgreSQL tenant-scoped. Setiap menu memiliki 10 file REIC fisik di `../reic-engine/modules/`.

- Dashboard dan daftar modul: `index.html`.
- UI: `billing.css` dan `billing.js`.
- Skema database: `../backend/migrations/010_billing_payment.sql`, `010_billing_payment_351_375.sql`, and `011_billing_payment_runtime_reconcile.sql`.
- API: `../backend/api/hosting/[...route].mjs` dengan autentikasi bearer, tenant scope, role guard, File Manager mirror, dan audit.

Invoice dibuat dengan perhitungan item di server. Refund tetap berupa permintaan dan tidak mengeksekusi transfer dana. Payment attempt hanya pending dan tidak melakukan charge. Status settled harus datang dari webhook provider yang diverifikasi. Refund tetap berupa permintaan. Jangan menganggap halaman workspace sebagai integrasi payment gateway live.
