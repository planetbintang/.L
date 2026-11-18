# 464 · Task Scheduler

Fungsi: Menjadwalkan tugas sistem.
Layout: Kalender dan daftar tugas
Tampilan: Scheduler

Workspace ini menggunakan API VendorDomain terautentikasi untuk record metadata tenant.

- API: GET/POST /api/hosting/systems/464; PUT/DELETE /api/hosting/systems/464/{uuid}
- Storage: vendordomain_system_records, feature_code=464
- Roles: viewer read; owner/admin/operator write sesuai backend route
- Secret: tidak boleh disimpan dalam metadata atau browser
- Status: draft, pending, review, archived
- Provider/server mutation: disabled; memerlukan adapter server-side, approval, dan audit terpisah.
