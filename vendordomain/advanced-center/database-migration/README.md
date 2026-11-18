# 460 · Database Migration

Fungsi: Mengelola catatan migrasi skema database.
Layout: Daftar migrasi
Tampilan: Status migrasi

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/460; PUT/DELETE /api/hosting/systems/460/{uuid}
- Storage: vendordomain_system_records, feature_code=460
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
