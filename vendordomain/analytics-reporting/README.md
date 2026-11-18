# Analytics & Reporting 401–425

25 menu dashboard dengan 250 file fisik (10 per menu: 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, 2 REICG). Workspace dibuka dari Dashboard VendorDomain dan menggunakan URL backend serta sesi yang sama.

Data diminta dari `/api/hosting/systems/{401..425}`. Bila endpoint belum tersedia, UI menampilkan konektor belum tersedia; tidak ada metrik sintetis. API wajib memvalidasi sesi, tenant, role, audit, rate limit, dan payload. Jangan menaruh secret provider di browser.

IANA mengelola koordinasi root DNS/TLD dan RDAP bootstrap; APNIC menyediakan data IP/ASN regional; PANDI mengelola namespace .id. Pendaftaran, transfer, renewal, pembayaran, dan metrik live memerlukan adapter provider terverifikasi.
