# 455 · Environment Variables

Fungsi: Mengelola metadata variabel lingkungan tanpa menampilkan secret.
Layout: Tabel nama dan metadata
Tampilan: Pengaturan aman

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/455; PUT/DELETE /api/hosting/systems/455/{uuid}
- Storage: vendordomain_system_records, feature_code=455
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
