# 208 · API Authorization

Mengatur peran, scope, dan izin akses endpoint.

- Layout: permission matrix.
- Tenant API: `GET/POST /api/hosting/systems/208`, `PUT/DELETE /api/hosting/systems/208/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
