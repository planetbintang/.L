# 207 · API Authentication

Mengelola metode autentikasi dan kebijakan sesi API.

- Layout: panel metode autentikasi.
- Tenant API: `GET/POST /api/hosting/systems/207`, `PUT/DELETE /api/hosting/systems/207/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
