# VendorDomain

## Portal utama

- **[Dashboard REIC — 25 menu / 250 file fisik](./dashboard/index.html)** — pusat kendali Dashboard 001–025, berbagi sesi akun VendorDomain, membaca ringkasan domain/member/File Manager dari API tenant saat backend aktif, serta menampilkan status integrasi.
- **[SNAPS — PLANETBINTANG Central Cloud](./cloud/index.html)** — control plane cloud terpusat untuk katalog domain, DNS, compute, hosting, storage, database, network, security, API, AI, observability, billing, dan deployment. Setiap item ditautkan ke halaman fitur REIC pada registry 500 fitur.
- **[VendorDomain — Domain & Web Services](./index.html)** — portal layanan utama dengan pemeriksaan format domain, generator nama, estimator biaya, penyimpanan catatan/keranjang lokal, draft website yang dapat diekspor sebagai HTML, koneksi health-check backend, dan pencarian seluruh 500 modul.
- **[Workspace operasional Enterprise](./enterprise/index.html)** — 150 ruang kerja modul dengan CRUD data, pencarian/filter, ekspor/impor JSON, audit, konfigurasi API, dan DNS Manager Cloudflare.
- **[Direktori 500 fitur](./features/index.html)** — katalog teknis dan halaman detail tiap fitur.
- **[Backend API](./backend/README.md)** — Node.js API untuk data persisten, validasi domain, audit dan DNS Cloudflare opsional.

## DNS Management 076–100\n\n- **[DNS Management](./dns-management/index.html)** — 25 workspace DNS untuk zona, record A/AAAA/CNAME/MX/TXT/NS/SRV/CAA/PTR/SOA, DNSSEC, lookup, propagation, resolver, cache, forwarding, failover, monitoring, dan konfigurasi.\n- Registry modul memetakan **250 file fisik** (10 per menu): 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.\n- DNS zone dan record dapat disimpan persisten per tenant melalui Hosting API dan migration `004_dns_management.sql`. Status tetap draft sampai adapter provider DNS, domain ownership, approval, dan uji authoritative berhasil.\n- IANA dipakai untuk root/TLD dan RDAP bootstrap; APNIC untuk IP/ASN; PANDI untuk namespace `.id`. Ketiganya bukan satu API registrasi domain universal.\n\n## Domain Marketplace 051–075

- **[Domain Marketplace](./marketplace/index.html)** — 25 modul katalog domain, TLD directory, RDAP lookup, shortlist, keyword/short-domain tools, premium listing, draft bidding, reseller/broker workflows, dan valuasi indikatif.
- **250 file fisik** pada `marketplace/modules/051-*` hingga `075-*`; setiap modul memiliki 10 file: 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.
- IANA digunakan untuk koordinasi root/TLD dan RDAP bootstrap; PANDI untuk namespace `.id`; APNIC untuk IP/ASN, bukan registrasi nama domain.
- Pendaftaran, transfer, renewal, transaksi premium/auction, pembayaran, dan harga live belum diaktifkan tanpa registrar/API partner dan backend produksi yang terverifikasi.

## Sistem menu dan aset

Registry `features/index.json` memuat 500 menu dengan ID, modul, kategori, deskripsi, fungsi, status integrasi, dan `detailPath` masing-masing. Halaman detail REIC berada di `features/pages/feature-NNN/index.reic`, menggunakan `feature-runtime.js` dan `api-config.js`; halaman hasil publikasi tersedia sebagai HTML melalui proses konversi REIC. Dokumentasi modul dan struktur data berada di folder masing-masing.

Central Cloud menambahkan:
- `cloud/index.reic` — sumber tampilan SNAPS / PLANETBINTANG.
- `cloud/index.html` — halaman statis GitHub Pages.
- `cloud/cloud.css` dan `cloud/cloud.js` — tema, katalog layanan, pencarian, filter, dan routing.
- `cloud/database.schema.json` — skema logis proyek, domain, DNS, instance layanan, dan audit.
- `cloud/README.md` — dokumentasi sistem.

## Account System dan Dashboard Profil

Portal utama VendorDomain menambahkan tombol **MASUK / REGISTER** pada header workspace. Setelah backend HTTPS dikonfigurasi, pengguna dapat membuat akun, login, membuka dashboard profil, mengubah pengaturan akun/kata sandi, mendaftarkan domain ke workspace, mencatat metadata dokumen ke File Manager, dan mengelola peran anggota workspace. Data akun, domain, file metadata, dan audit dibatasi per tenant.

Sumber implementasi:
- `account.js` dan `account.css` — antarmuka register, login, dashboard, profil, domain, File Manager, dan manajemen.
- `backend/server.mjs` — autentikasi scrypt, token sesi, pembatasan percobaan login, dan endpoint tenant.
- `backend/migrations/002_account_identity.sql` — kolom identitas, sesi, dan registri metadata File Manager.

## Batas integrasi produksi

Portal dan tools lokal berjalan sebagai frontend statis di GitHub Pages. Pemeriksaan domain di portal memvalidasi sintaks saja, bukan ketersediaan registrar. Estimator adalah simulasi, bukan harga penawaran vendor. Keranjang dan draft website disimpan di browser hingga diekspor; tidak memproses pembayaran atau memublikasikan situs otomatis.

Untuk data persisten dan DNS live, deploy backend secara terpisah melalui HTTPS dengan ADMIN_TOKEN, ALLOWED_ORIGIN, disk persisten, dan secret Cloudflare server-side bila diperlukan. Pendaftaran/transfer/perpanjangan domain, hosting, email, pembayaran, dan layanan vendor lain memerlukan integrasi API provider khusus dan tidak dianggap aktif sebelum dikonfigurasi serta diuji. GitHub Pages tidak menjalankan database atau layanan backend.

## Deployment

Workflow [Deploy entire .L system to GitHub Pages](../.github/workflows/deploy-pages.yml) dipicu oleh push ke branch `io`. Setelah perubahan digabungkan, periksa Actions untuk status deployment. URL halaman dapat berbeda mengikuti konfigurasi Pages repository.

## Pengembang dan konfigurasi inti

- Semua 25 fitur modul **Pengembang dan konfigurasi inti** (ID 476–500) dibuka melalui workspace berlapis di [`developer-core/index.html`](./developer-core/index.html).
- Setiap fitur memiliki enam lapisan: Layout, Pilihan, Penerapan, Penyimpanan, Penyimpanan Sistem Folder/File, dan Konfigurasi. Variasi layout: Rail, Split, Stack, Grid, dan Console.
- Draft serta JSON konfigurasi dapat divalidasi, disimpan di browser, diimpor, dan diekspor. Registry fitur berada di [`config/developer-core/registry.json`](./config/developer-core/registry.json).
- Penyimpanan browser bersifat lokal per perangkat. Penulisan ke repository, penerapan CI/CD, dan deployment sungguhan tetap memerlukan backend/API atau workflow yang terautentikasi; halaman ini tidak menjalankan perubahan produksi.

## Ribuan file lapisan runtime

Layer System menambahkan 1.500 file sumber khusus untuk 500 fitur (tiga file per fitur):
- `layers/feature-NNN/manifest.json` — entrypoint dan peta lapisan.
- `layers/feature-NNN/service.reic` — kontrak layanan REIC dengan 10 lapisan tanggung jawab.
- `layers/feature-NNN/controller.js` — controller ES module khusus fitur yang memanggil shared engine.

Runtime bersama berada di `layer-system/`: `runtime.js` memuat manifest, kontrak, dan controller; `engine.js` membangun panel konfigurasi; `engine.css` menyediakan layout; `registry.json` mendaftarkan seluruh 500 bundle. `features/feature-runtime.js` menghubungkan setiap halaman fitur ke runtime lapisan.

Setiap halaman menampilkan 10 lapisan: Identity & Registry, Presentation & REIC, Service Contract, Controller Runtime, Validation Engine, Persistence Adapter, Security Policy, Observability, API Boundary, dan Deployment Metadata. Mesin browser mendukung validasi JSON, penyimpanan lokal, serta ekspor konfigurasi. Ini merupakan scaffold runtime aktif untuk konfigurasi lokal, bukan klaim bahwa seluruh operasi provider cloud telah aktif. Provisioning, registrar, billing, database persisten, dan operasi DNS tetap memerlukan backend dan kredensial provider yang aman.

## Ekosistem platform dan operasi

- [Service catalog](./ecosystem/service-catalog.json) — status domain layanan dan dependensi provider.
- [Event envelope](./ecosystem/event-envelope.schema.json) — kontrak event berversi untuk integrasi asinkron.
- [Provider adapter contract](./ecosystem/provider-adapter-contract.md) — batas aman integrasi pihak ketiga.
- [Production readiness checklist](./ecosystem/production-readiness.md) — gerbang keamanan dan kesiapan produksi.
- [PostgreSQL core migration](./backend/migrations/001_core.sql) — skema tenant, user, membership, project, domain, DNS, instance, dan audit.
- [Backend integration tests](./backend/test/server.test.mjs) — pengujian API melalui Node.js test runner; CI workflow ada di `.github/workflows/vendordomain-api-tests.yml`.

Navigasi VendorDomain sekarang memiliki pintasan **CENTRAL CLOUD** ke control plane katalog layanan.


## 51 REIC automation blueprints

- [51 lembar blueprint otomasi biner SNAPS · PLANETBINTANG](./blueprints/index.html) — 51 dokumen penjelasan, 51 kontrak .reic, dan 2.601 baris rumus biner yang dapat ditinjau.
- [Formula DSL dan batas runtime](./blueprints/FORMULA-DSL.md) — semantik operator, gerbang Owner, dan alur parser.
- [Schema kontrak REIC](./blueprints/reic-blueprint.schema.json) dan [validator paket](./blueprints/verify-blueprints.mjs).

Paket blueprint berstatus spesifikasi sampai parser/runtime, integrasi backend, sandbox, dan persetujuan Owner tersedia. Rumus tidak mengeksekusi operasi cloud secara langsung.


## Manual REIC platform components

Library [vendordomain/reic](./reic/README.md) adds 36 manual REIC components in six domains: identity and multi-user access, PostgreSQL and synchronization, API Gateway and module communication, DNS/domain/hosting/cloud storage, monitoring/backup/recovery/security, and billing/marketplace/enterprise. The contracts share OWNER governance, SNAPS policy authority, PLANETBINTANG ownership, deny-by-default, tenant isolation, idempotency and audit. Run `npm run validate:reic` from `vendordomain/backend` to validate the registry. Migration `002_platform_modules.sql` requires review and a tested backup before application.


## DNS Management 076–100

- [DNS Management Control Center](./dns-management/index.html) — 25 menu DNS 076–100.
- 250 file fisik pada `dns-management/modules/076-*` sampai `100-*`, masing-masing 10 file: dua `.reic`, `.reicss`, `.reicjs`, `.reicdb`, dan `.reicg`.
- Registry: `dns-management/registry.json`; UI: `index.html`, `dns.css`, `dns.js`.
- Endpoint DNS Cloudflare yang tersedia masih administratif dan menggunakan `ADMIN_TOKEN` server-side, bukan sesi tenant. Jangan membuka secret ke browser. Operasi DNS multi-tenant memerlukan endpoint session-scoped, verifikasi domain, pemetaan zona per tenant, role check, dan audit.

## SSL & Security 101–125

- **[SSL & Security Center](./ssl-security/index.html)** — 25 workspace khusus sertifikat, CSR, instalasi, renewal, validasi domain, monitoring, TLS, security headers, CA, certificate chain, key references, audit, dan log.
- **250 file modul** (10 per menu) beserta 25 halaman workspace interaktif, manifest, skema data, controller, service, token desain, dan pengujian.
- **API tenant-scoped** tersedia pada `/api/hosting/ssl/{module-slug}` untuk menyimpan metadata draft ke PostgreSQL dan File Manager; terapkan migration `backend/migrations/005_ssl_security.sql` terlebih dahulu.
- Operasi penerbitan/instalasi sertifikat, ACME, TLS probe, dan perubahan konfigurasi server tetap dinonaktifkan sampai CA/provider adapter, secrets server-side, verifikasi domain, approval, dan audit produksi tersedia.


## Sistem Aktif 001–125

Satu sistem terpadu bernomor 001–125. Setiap nomor memiliki 10 file fisik di `systems/NNN-slug/` (2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, 2 REICG). Halaman 001–100 dipertahankan; 101–125 menggunakan workspace SSL & Security. DetailPath registry diarahkan ke `pages/NNN-slug.html`. Jalankan migration backend `006_active_systems_001_125.sql` untuk penyimpanan tenant.


## Email & Communication 176–200

- [Email & Communication Control Center](./email-communication/index.html) — 25 menu operasional untuk akun, hosting email, forwarding, alias, MX, SPF, DKIM, DMARC, keamanan, template, kampanye, dan log.
- 250 file fisik di `email-communication/modules/176-*` sampai `200-*`, masing-masing 10 file: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.
- API tenant-scoped: `GET/POST /api/hosting/email/{176..200}`, `PUT/DELETE /api/hosting/email/{176..200}/{uuid}`; terapkan migration `backend/migrations/007_email_communication_176_200.sql` setelah 001–006.
- Data metadata dicatat ke PostgreSQL tenant, File Manager dan audit. SMTP delivery, mailbox provisioning, IMAP/POP3, webmail, migration dan deliverability memerlukan provider adapter server-side yang terverifikasi.


## Unified active systems 001–200

- One dashboard registry at `dashboard/registry.json` now exposes all 200 menu items and routes each to its active workspace.
- Systems 001–125 retain their existing 1,250 physical REIC files and active pages.
- Systems 126–175 now have 50 workspaces, 500 physical files (10 per system), and tenant-scoped record forms.
- Systems 176–200 retain the 250 Email & Communication files and their email control center.
- Total active catalog: **200 menu systems / 2,000 physical REIC files**. The 500 broader feature catalogue remains separate; only entries 001–200 are part of this integrated active range.
- Apply migration `backend/migrations/008_extend_active_systems_001_175.sql` after migrations 001–007 to permit tenant records for systems 126–175. The existing systems API now accepts 001–175; email 176–200 uses its dedicated endpoint.
- Provider-side actions remain gated: domain registration, hosting changes, server restarts, DNS changes, SMTP delivery and similar operations require verified provider adapters, approvals, secrets management, and production tests.


## REIC Engine 226–250

- **[REIC Engine Workspace](./reic-engine/workspace.html)** — workspace terintegrasi untuk 25 menu REIC Engine, pencarian modul, validasi JSON, penyimpanan draft lokal, ekspor registry, dan lookup informasi RDAP.
- **250 file fisik aktif** pada `reic-engine/modules/226-reic-dashboard` hingga `250-reic-configuration`; setiap menu memiliki 10 file: 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.
- Dashboard REIC menggabungkan menu 001–200 dan 226–250; modul 201–225 tetap tersedia melalui API & Developer workspace. File modul REIC Engine ditautkan langsung dari registry Dashboard.
- Workspace membaca indikator sesi dari `vd-account-session` dan konfigurasi API VendorDomain yang sama dengan Dashboard. Draft lokal tetap berada di browser sampai endpoint tenant REIC dipasang.
- IANA RDAP bootstrap digunakan untuk pencarian domain global; APNIC RDAP untuk IP/ASN; domain `.id` diarahkan ke WHOIS PANDI. Ketiganya bukan registrar universal. Registrasi, transfer, renewal, pembayaran, eksekusi kode, crawling eksternal, dan deployment memerlukan provider/adapter backend yang terotorisasi dan belum diaktifkan oleh file frontend.


## AI & Automation 251–275

- [AI & Automation Workspace](./ai-automation/index.html) — 25 menu AI terhubung ke Dashboard REIC.
- 250 file fisik di `reic-engine/modules/251-ai-center` hingga `275-ai-configuration`; setiap menu memiliki 10 file: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.
- Dashboard registry menjadi 300 menu dan 3.000 entri file sistem; REIC Engine menjadi 50 menu dan 500 file.
- API tenant REIC menerima moduleCode 226–275; tulis owner/admin/operator, viewer hanya baca. Draft AI lokal dan heuristik tersedia; model eksternal, image rendering, crawler server-side, serta aksi provider memerlukan adapter, secret manager, approval, audit, dan tes produksi.
- IANA RDAP bootstrap untuk domain global, APNIC RDAP untuk IP/ASN, PANDI untuk namespace .id. Registrasi memerlukan registrar terakreditasi.


## SEO & Search Engine 276–300

- [SEO & Search Engine Workspace](./seo-search/index.html) — 25 menu SEO 276–300 dengan satu workspace terpadu dan fungsi per menu.
- 250 file fisik di `reic-engine/modules/276-seo-center` sampai `300-seo-reports`; masing-masing 10 file: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.
- Dashboard REIC menambahkan 25 menu SEO; registry dashboard menjadi 300 menu / 3.000 file fisik (API & Developer 201–225 tetap workspace tersendiri).
- Draft tenant menggunakan endpoint REIC Engine yang diperluas untuk menerima moduleCode 226–300. Akses memerlukan sesi; viewer read-only, owner/admin/operator dapat menulis. Data lokal tetap tersedia sebagai fallback browser.
- Search Console, data ranking/keyword live, crawler eksternal, backlink discovery, dan indexing status memerlukan OAuth/provider server-side dan tidak diaktifkan hanya oleh frontend.


## User & Access Management 326–350

- [User & Access Management](./user-access/index.html) — 25 menu identitas, profil, direktori, role, autentikasi, dan kontrol akses.
- 250 file fisik di `user-access/modules/326-user-center` sampai `350-access-logs`; tiap menu memiliki 10 file (2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, 2 REICG).
- Workspace memakai sesi dan endpoint akun VendorDomain yang sudah ada. MFA, recovery, audit logs, riwayat login, sesi perangkat, verifikasi, grup, dan tipe akun tambahan menunggu endpoint backend khusus.


## Server & Infrastructure 301–325

- [Infrastructure Center](./infrastructure/index.html) — satu workspace untuk 25 menu server dan infrastruktur (301–325).
- **250 file fisik REIC** di `infrastructure/modules/301-*` sampai `325-*`; masing-masing menu memiliki 10 file: 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.
- Registry menu terpadu: `dashboard/registry.json` (350 menu terdaftar, 3.500 file menu). Dashboard menampilkan 5.500 file terhitung termasuk 2.000 file sistem yang direferensikan oleh registry fitur.
- Workspace mendukung inventaris dan pencatatan lokal. Penyimpanan lintas perangkat memerlukan backend tenant; kontrol langsung server/cloud, provisioning, deployment, backup/restore, firewall, Kubernetes, dan otomasi provider tetap menunggu adapter backend aman, approval Owner, audit, dan pengujian produksi.
- IANA mengelola root/TLD dan RDAP bootstrap; APNIC mengelola registri IP/ASN regional Asia Pasifik; PANDI mengelola namespace .id. Ini bukan satu API registrasi domain universal. Pendaftaran .id memerlukan registrar yang berwenang.


## Support & Customer Service 426–450

- [Support & Customer Service Control Center](./support-customer-service/index.html) — 25 menu untuk support center, help/knowledge base, FAQ, ticket, chat history, keluhan, domain/DNS/hosting/SSL/API/billing support, insiden, status layanan, maintenance, feedback, dan konfigurasi.
- 250 file fisik di `support-customer-service/modules/426-*` sampai `450-*`; setiap menu memiliki 10 file: 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, dan 2 REICG.
- Dashboard registry menjadi 400 menu / 4.000 file sistem. Shortcut Support & Customer Service tersedia di dashboard.
- Endpoint tenant `GET/POST /api/support/records`, `PUT/DELETE /api/support/records/{uuid}`, dan `GET /api/support/summary` memakai sesi akun VendorDomain, isolasi tenant, audit, serta role owner/admin/operator untuk tulis dan viewer untuk baca.
- Migration `backend/migrations/009_support_customer_service_426_450.sql` disediakan untuk skema PostgreSQL. Runtime backend saat ini memakai file store persisten; migration tidak otomatis mengubah storage runtime.
- Live chat real-time, notifikasi email/SMS, SLA automation, dan status provider memerlukan integrasi tambahan. IANA root/TLD/RDAP, APNIC IP/ASN, dan PANDI/registrar berwenang untuk `.id` tetap merupakan jalur terpisah.
\n\n## Reseller & Partner 376–400\n- 25 sistem terdaftar pada Dashboard REIC dengan 250 file fisik.\n- Setiap sistem memiliki dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG.\n- Backend, registrar, pembayaran, verifikasi, dan payout memerlukan integrasi resmi serta pengujian produksi.\n