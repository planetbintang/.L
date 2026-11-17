# 214 · API Rate Limits

Mendefinisikan batas request per tenant, key, dan jendela waktu.

- Layout: panel kuota.
- Tenant API: `GET/POST /api/hosting/systems/214`, `PUT/DELETE /api/hosting/systems/214/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
