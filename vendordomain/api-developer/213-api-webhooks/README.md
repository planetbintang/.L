# 213 · API Webhooks

Mencatat target webhook, event, dan kebijakan pengiriman.

- Layout: konfigurasi webhook.
- Tenant API: `GET/POST /api/hosting/systems/213`, `PUT/DELETE /api/hosting/systems/213/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
