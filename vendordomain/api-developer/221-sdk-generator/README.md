# 221 · SDK Generator

Menyusun spesifikasi SDK untuk bahasa pemrograman pilihan.

- Layout: generator SDK.
- Tenant API: `GET/POST /api/hosting/systems/221`, `PUT/DELETE /api/hosting/systems/221/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
