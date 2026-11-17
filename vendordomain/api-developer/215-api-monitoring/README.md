# 215 · API Monitoring

Memantau uptime dan latency berdasarkan health check nyata.

- Layout: monitoring layanan.
- Tenant API: `GET/POST /api/hosting/systems/215`, `PUT/DELETE /api/hosting/systems/215/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
