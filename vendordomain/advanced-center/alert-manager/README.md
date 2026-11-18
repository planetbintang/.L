# 470 · Alert Manager

Fungsi: Mengelola aturan peringatan dan ambang batas.
Layout: Aturan dan riwayat
Tampilan: Alert console

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/470; PUT/DELETE /api/hosting/systems/470/{uuid}
- Storage: vendordomain_system_records, feature_code=470
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
