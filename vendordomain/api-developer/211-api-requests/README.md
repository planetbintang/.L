# 211 · API Requests

Melihat riwayat request yang tersedia dari backend terhubung.

- Layout: tabel request.
- Tenant API: `GET/POST /api/hosting/systems/211`, `PUT/DELETE /api/hosting/systems/211/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
