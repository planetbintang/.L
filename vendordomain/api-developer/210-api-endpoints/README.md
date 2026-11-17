# 210 · API Endpoints

Mengelola katalog metode, path, versi, dan status endpoint.

- Layout: tabel endpoint.
- Tenant API: `GET/POST /api/hosting/systems/210`, `PUT/DELETE /api/hosting/systems/210/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
