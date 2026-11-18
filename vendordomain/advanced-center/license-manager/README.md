# 474 · License Manager

Fungsi: Mengelola metadata lisensi dan masa berlaku; tidak menyimpan kunci lisensi.
Layout: Tabel lisensi
Tampilan: Status dan masa berlaku

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/474; PUT/DELETE /api/hosting/systems/474/{uuid}
- Storage: vendordomain_system_records, feature_code=474
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
