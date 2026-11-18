# 458 · Database Backup

Fungsi: Mengelola jadwal dan riwayat backup database.
Layout: Jadwal dan riwayat
Tampilan: Backup manager

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/458; PUT/DELETE /api/hosting/systems/458/{uuid}
- Storage: vendordomain_system_records, feature_code=458
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
