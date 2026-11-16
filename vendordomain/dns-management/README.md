# DNS Management 076–100

25 menu × 10 file fisik (2 × REIC, REICSS, REICJS, REICDB, REICG), total 250 file menu.

Entry point `index.html`; visual `dns.css`; interaksi `dns.js`; registry `registry.json`.

Backend DNS yang tersedia saat ini menggunakan ADMIN_TOKEN server-side, bukan sesi tenant member. Jangan mengirim token admin ke browser. Operasi DNS multi-tenant memerlukan endpoint berbasis sesi, verifikasi kepemilikan domain, pemetaan zona per tenant, pemeriksaan role, dan audit tenant. Cloudflare adapter mendukung A, AAAA, CNAME, MX, TXT, NS, SRV, CAA. PTR, SOA, DNSSEC, forwarding, failover, flush dan monitoring memerlukan provider/otoritas/agent khusus.

IANA mengoordinasikan DNS root/TLD/RDAP bootstrap; APNIC mengelola IP/ASN dan reverse DNS sesuai delegasi; PANDI mengelola namespace .id. GitHub Pages hanya frontend statis. Produksi memerlukan backend HTTPS, database persisten, backup, MFA, audit, secrets server-side, verifikasi domain dan isolasi tenant.
