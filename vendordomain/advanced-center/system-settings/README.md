# 453 · System Settings

Fungsi: Mengelola pengaturan sistem.
Layout: Navigasi pengaturan
Tampilan: Settings center

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/453; PUT/DELETE /api/hosting/systems/453/{uuid}
- Storage: vendordomain_system_records, feature_code=453
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
