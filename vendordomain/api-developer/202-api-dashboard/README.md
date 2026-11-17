# 202 · API Dashboard

Ringkasan request, error, latency, dan kuota berdasarkan data terhubung.

- Layout: grafik request.
- Tenant API: `GET/POST /api/hosting/systems/202`, `PUT/DELETE /api/hosting/systems/202/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
