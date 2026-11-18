# 468 · Audit Trail

Fungsi: Mencatat perubahan penting dan referensi audit.
Layout: Timeline dan tabel
Tampilan: Audit history

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/468; PUT/DELETE /api/hosting/systems/468/{uuid}
- Storage: vendordomain_system_records, feature_code=468
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
