# Support & Customer Service 426–450

- Dashboard workspace: [index.html](./index.html)
- Registry: [registry.json](./registry.json)
- 25 menu, masing-masing 10 file fisik: dua `.reic`, dua `.reicss`, dua `.reicjs`, dua `.reicdb`, dan dua `.reicg` (250 file).
- Record support tersimpan pada store persisten backend per tenant melalui `/api/support/records`; sesi berasal dari akun VendorDomain yang sama. Owner/admin/operator dapat menulis; viewer hanya baca. Penghapusan dibatasi owner/admin.
- Menu chat menyimpan catatan percakapan; bukan koneksi WebSocket/live chat. Email/SMS, notifikasi, SLA timer, routing otomatis, dan integrasi provider belum dianggap aktif.
- Migration `backend/migrations/009_support_customer_service_426_450.sql` disediakan untuk deployment PostgreSQL. Backend Node.js saat ini memakai file store persisten `DATA_DIR/vendordomain.json`; migration tidak otomatis diterapkan oleh server.
- GitHub Pages menayangkan frontend statis. Deploy backend Node.js terpisah melalui HTTPS, atur `ALLOWED_ORIGIN`, `ADMIN_TOKEN` minimal 32 karakter, disk persisten, dan backup. Login tenant harus tersedia untuk penggunaan lintas perangkat.
