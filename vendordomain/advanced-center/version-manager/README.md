# 473 · Version Manager

Fungsi: Mengelola versi aplikasi dan riwayat rilis.
Layout: Tabel versi dan riwayat
Tampilan: Version control

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/473; PUT/DELETE /api/hosting/systems/473/{uuid}
- Storage: vendordomain_system_records, feature_code=473
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
