# 462 · Queue Management

Fungsi: Memantau antrean pekerjaan dan status job.
Layout: Tabel antrean
Tampilan: Status job

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/462; PUT/DELETE /api/hosting/systems/462/{uuid}
- Storage: vendordomain_system_records, feature_code=462
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
