# 206 · API Keys

Mencatat metadata kunci API; nilai rahasia tetap disimpan di server/provider.

- Layout: tabel metadata key.
- Tenant API: `GET/POST /api/hosting/systems/206`, `PUT/DELETE /api/hosting/systems/206/{uuid}`.
- PostgreSQL tenant isolation; REIC file mirroring into File Manager.
- Provider actions remain metadata/draft until an approved provider adapter is configured.
- Never store API secrets, passwords, private keys, PEM, or PFX material in this module.
