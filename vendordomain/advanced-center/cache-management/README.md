# 461 · Cache Management

Fungsi: Mengelola metadata kapasitas dan status cache.
Layout: Panel cache
Tampilan: Kapasitas dan status

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/461; PUT/DELETE /api/hosting/systems/461/{uuid}
- Storage: vendordomain_system_records, feature_code=461
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
