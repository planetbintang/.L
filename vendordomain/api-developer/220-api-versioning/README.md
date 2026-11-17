# 220 · API Versioning

Mencatat versi API, status rilis, dan catatan perubahan.

- Layout: riwayat versi.
- Tenant API: `GET/POST /api/hosting/systems/220`, `PUT/DELETE /api/hosting/systems/220/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
