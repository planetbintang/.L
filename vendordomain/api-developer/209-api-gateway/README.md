# 209 · API Gateway

Mendefinisikan routing, upstream, dan kebijakan gateway.

- Layout: diagram routing.
- Tenant API: `GET/POST /api/hosting/systems/209`, `PUT/DELETE /api/hosting/systems/209/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
