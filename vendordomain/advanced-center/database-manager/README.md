# 457 · Database Manager

Fungsi: Mengelola inventaris database dan tabel.
Layout: Daftar database dan tabel
Tampilan: Database console

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/457; PUT/DELETE /api/hosting/systems/457/{uuid}
- Storage: vendordomain_system_records, feature_code=457
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
