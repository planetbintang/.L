# 225 · API Configuration

Mengelola konfigurasi API non-rahasia dan metadata environment.

- Layout: panel konfigurasi.
- Tenant API: `GET/POST /api/hosting/systems/225`, `PUT/DELETE /api/hosting/systems/225/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
