# 467 · Error Logs

Fungsi: Menelusuri kesalahan aplikasi.
Layout: Daftar error
Tampilan: Error viewer

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/467; PUT/DELETE /api/hosting/systems/467/{uuid}
- Storage: vendordomain_system_records, feature_code=467
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
