# 475 · System Health

Fungsi: Memeriksa indikator kesehatan sistem dari sumber terverifikasi.
Layout: Panel pemeriksaan
Tampilan: Health monitor

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/475; PUT/DELETE /api/hosting/systems/475/{uuid}
- Storage: vendordomain_system_records, feature_code=475
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
