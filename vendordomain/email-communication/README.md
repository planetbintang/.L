# Email & Communication 176–200

25 workspace dan 250 file fisik (10/menu: 2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, 2 REICG). UI: index.html, email.css, email.js. Registry: registry.json.

API tenant-scoped: GET/POST /api/hosting/email/{176..200}; PUT/DELETE /api/hosting/email/{176..200}/{uuid}. Terapkan migration backend/migrations/007_email_communication_176_200.sql setelah migration 001–006.

Record disimpan pada PostgreSQL per tenant, dicerminkan ke File Manager, dan dicatat pada audit. Mailbox provisioning, SMTP delivery, IMAP/POP3, webmail, migration, spam filtering dan deliverability tetap memerlukan provider adapter server-side, secret manager, domain verification, abuse controls, dan pengujian. Tidak ada klaim pengiriman email live pada rilis ini.
