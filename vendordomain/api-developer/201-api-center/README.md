# 201 · API Center

Pusat pengelolaan API, katalog endpoint, versi, dan status layanan.

- Layout: dashboard endpoint.
- Tenant API: `GET/POST /api/hosting/systems/201`, `PUT/DELETE /api/hosting/systems/201/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
