# 465 · Process Manager

Fungsi: Memantau metadata proses sistem.
Layout: Tabel proses
Tampilan: Process monitor

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/465; PUT/DELETE /api/hosting/systems/465/{uuid}
- Storage: vendordomain_system_records, feature_code=465
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
