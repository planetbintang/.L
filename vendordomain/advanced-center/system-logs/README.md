# 466 · System Logs

Fungsi: Menelusuri catatan log sistem.
Layout: Tabel log dan filter
Tampilan: Log explorer

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/466; PUT/DELETE /api/hosting/systems/466/{uuid}
- Storage: vendordomain_system_records, feature_code=466
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
