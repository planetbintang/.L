# 471 · Maintenance Mode

Fungsi: Mengatur jadwal pemeliharaan dan cakupan layanan.
Layout: Kontrol dan jadwal
Tampilan: Maintenance settings

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/471; PUT/DELETE /api/hosting/systems/471/{uuid}
- Storage: vendordomain_system_records, feature_code=471
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
