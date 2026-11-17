# 219 · API Sandbox

Mengelola konfigurasi lingkungan uji terpisah dari produksi.

- Layout: workspace sandbox.
- Tenant API: `GET/POST /api/hosting/systems/219`, `PUT/DELETE /api/hosting/systems/219/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
