# 469 · Notification Manager

Fungsi: Mengelola template dan kanal notifikasi.
Layout: Daftar dan editor template
Tampilan: Notification center

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/469; PUT/DELETE /api/hosting/systems/469/{uuid}
- Storage: vendordomain_system_records, feature_code=469
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
