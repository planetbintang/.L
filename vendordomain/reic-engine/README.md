# REIC Engine 226–250

Pusat mesin REIC yang terhubung ke Dashboard VendorDomain. Registry mendaftarkan 25 modul dan 250 file fisik (10 per modul: dua REIC, dua REICSS, dua REICJS, dua REICDB, dan dua REICG).

Workspace menyediakan pencarian modul, validasi paket, pratinjau layout, konfigurasi lokal, dan ekspor JSON. IANA RDAP bootstrap digunakan untuk domain global; APNIC RDAP untuk IP/ASN; namespace .id diarahkan ke WHOIS PANDI.

Batas produksi: lookup registry bersifat informasi. IANA bukan registrar, APNIC bukan pendaftar domain, dan WHOIS PANDI bukan API transaksi. Eksekusi kode arbitrer, crawling lintas situs, deployment, penulisan provider, registrar/EPP, pembayaran, dan persistensi lintas anggota tetap nonaktif sampai adapter backend terautentikasi, tenant/RBAC, audit, sandbox, serta kredensial resmi dikonfigurasi.


## Tenant persistence API

Backend routes `/api/reic-engine/records` and `/api/reic-engine/records/:id` use the same account session as VendorDomain, isolate records by tenant, enforce owner/admin/operator write access (viewer read-only), record mutations in account audit, cap JSON payloads at 64 KB, and reject credential-like fields. Set `DATA_DIR` to persistent protected storage and deploy the backend behind HTTPS before enabling multi-member use. Browser drafts remain local if no account session/API is configured.
