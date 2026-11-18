# 451 · System Center

Fungsi: Pusat administrasi sistem.
Layout: Dashboard admin
Tampilan: System console

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/451; PUT/DELETE /api/hosting/systems/451/{uuid}
- Storage: vendordomain_system_records, feature_code=451
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
