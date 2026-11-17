# 223 · Developer Console

Konsol request dan log teknis tanpa akses shell server.

- Layout: console request.
- Tenant API: `GET/POST /api/hosting/systems/223`, `PUT/DELETE /api/hosting/systems/223/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
