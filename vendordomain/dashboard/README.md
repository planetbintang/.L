# VendorDomain Dashboard REIC

Tahap 01: 25 menu dashboard, masing-masing memiliki 10 file fisik (250 file). Setiap folder menu menyimpan dua file REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG. Kontrak bersama dipakai sebagai template runtime; identitas, fungsi, layout, dan path tiap menu tercatat di `registry.json`.

Buka `index.html` melalui GitHub Pages. Konfigurasikan URL backend HTTPS melalui tombol KONFIGURASI API. Dashboard menguji `/health`, lalu membaca statistik tenant dari `/api/account/overview` dan daftar anggota dari `/api/account/members` memakai bearer session. Data transaksi, pendapatan, trafik, SSL, dan resource hosting tetap menunggu endpoint/provider khusus. Frontend tidak menyimpan API key atau secret.

APNIC mengelola IP/ASN, IANA mengoordinasikan DNS root dan identifier global, dan PANDI merupakan registry .id. Registrasi/renewal domain memerlukan registrar partner dan akses API/EPP yang sah. Operasi tulis default-deny sampai otorisasi, idempotency, dan audit tersedia.

## Data member dan statistik akun

Dashboard memakai konfigurasi API dan sesi yang sama dengan portal (`vd-portal-api` pada localStorage dan `vd-account-session` pada sessionStorage). Setelah pengguna login melalui Portal, dashboard membaca `/api/account/overview` untuk jumlah domain, domain aktif, membership workspace, dan metadata File Manager. Statistik penjualan, pendapatan, trafik, SSL, hosting, dan resource server tetap tidak tersedia sampai endpoint sumber data masing-masing disediakan; tidak ada angka sintetis yang dipakai.


Lookup registri memakai IANA RDAP bootstrap untuk domain global, APNIC RDAP untuk IP/ASN, dan portal WHOIS resmi PANDI untuk `.id`. Lookup tidak sama dengan registrasi domain.


## Dashboard module views — 2026-11

The dashboard runtime renders a dedicated view for each of the 25 registry modules rather than a shared placeholder panel. Each view includes its function, layout description, module file links, source endpoint/provider, and an explicit integration state.

- Tenant-backed views: domain totals, member directory, and available account activity.
- Platform health views: backend health response, reported database/storage state, and loaded REIC registry metadata.
- Provider-pending views: sales, revenue, visitor analytics, DNS inventory, SSL, hosting resource, website performance, server telemetry, cloud inventory, announcements, and incident alerts.
- Dashboard preferences: refresh preference and compact mode are saved locally on the current browser only.

The registry declares 25 modules and 10 physical source files per module (250 total): two REIC, two REICSS, two REICJS, two REICDB, and two REICG. The first module's ten files and the second module's ten files were checked against the repository. Other module paths remain defined by the registry and should be included in CI validation before release.

No sales, revenue, traffic, server, DNS, SSL, or registrar figures are fabricated. A successful `/health` response only confirms the health endpoint responds; it does not establish that APNIC, IANA, PANDI, registrar EPP, DNS, payments, or hosting providers are connected.

## Release gate

Do not advertise this dashboard as a fully operational domain registrar until the production backend is deployed, tenant/RBAC and security checks pass, a registrar partner and provider credentials are configured server-side, sandbox transactions pass, and operational monitoring plus backup/restore drills are complete. IANA RDAP and APNIC RDAP lookups are informational registry lookups; PANDI WHOIS is an external registry lookup path. They do not provide domain purchase or transfer capability.


## Email & Communication 176–200

Email & Communication terdaftar sebagai grup fitur di `features/index.json` dan ditampilkan pada navigasi/hasil pencarian dashboard. Fitur 176–200 membuka `../email-communication/index.html?module={id}`; tautan langsung Email Center juga tersedia di topbar. Workspace menyediakan 25 modul dan 250 file REIC fisik.

Data modul menggunakan sesi Portal VendorDomain dan API backend dengan base URL yang berakhir pada `/api/hosting`. Terapkan migration 007 dan jalankan `npm run verify:email` sebelum rilis. Dashboard tidak mengklaim SMTP delivery, mailbox provisioning, IMAP/POP3, atau kampanye live sebelum provider server-side terhubung dan lulus pengujian.
