# 463 · Cron Job Manager

Fungsi: Mengelola definisi jadwal cron.
Layout: Tabel jadwal
Tampilan: Konfigurasi cron

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/463; PUT/DELETE /api/hosting/systems/463/{uuid}
- Storage: vendordomain_system_records, feature_code=463
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
