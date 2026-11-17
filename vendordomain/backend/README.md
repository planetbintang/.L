# PlanetBintang Hosting API

Server-side API for Hosting Account Center. Deploy as a Vercel Node.js Function from root directory `vendordomain/backend` using PostgreSQL (Neon).

## API surface

Base path: `/api/hosting`
- `GET /health` — database and migration readiness.
- `POST /auth/register`, `POST /auth/login` — create account/workspace or issue a session.
- `GET /auth/me`, `POST /auth/logout` — inspect or revoke a bearer session.
- `GET /account/overview` — tenant-scoped service, domain, membership, file and activity metrics.
- `GET /account/members` — tenant-scoped member directory with role and status.
- `GET/PUT /account/profile` — profile data mirrored to File Manager.
- `POST /account/password` — change password and revoke other sessions.
- `GET/POST /services`, `PUT/DELETE /services/:id` — tenant-scoped hosting resources.
- `GET/POST /files`, `GET/PUT/DELETE /files/:id` — tenant-scoped File Manager REIC records.
- `GET /activity` — account audit stream.
- `GET /admin/cip/overview` — authenticated Owner/Admin infrastructure overview.
- `GET /admin/cip/{accounts|packages|domains|dns|email|files|databases|security|backups|webserver|services|integrations|applications|settings|logs}` — tenant-scoped CIP module data.

CIP routes share the same `/api/hosting` API base, bearer session, tenant membership and PostgreSQL tables. Mutating CIP operations return HTTP 405 until a real provider adapter, approval flow and security checks are configured.

Service records are mirrored to `file_manager_entries` under `hosting/accounts/services/{tenant-id}/{service-id}.reic`. Profile records are mirrored under `hosting/accounts/profiles/{user-id}.reic`. This is a database-backed File Manager namespace, not browser IndexedDB.

## Database setup

The Vercel team has a Neon integration available. Create/select a PostgreSQL database and set `DATABASE_URL` as a Vercel Secret for Production and Preview. Apply migrations in order:
1. `migrations/001_core.sql`
2. `migrations/002_account_identity.sql`
3. `migrations/003_hosting_workspace.sql`\n4. `migrations/004_dns_management.sql` — tenant-scoped DNS zones and records

`002_platform_modules.sql` is a separate platform migration and is not required by this Hosting API. Do not apply both files named `002` as a numeric sequence.

## Vercel environment

- `DATABASE_URL` — Neon/PostgreSQL pooled connection string; Secret.
- `HOSTING_ALLOWED_ORIGINS` — comma-separated exact origins. Production default: `https://planetbintang.github.io`.

Never expose database credentials, admin tokens, or provider secrets in browser JavaScript.

## Deploy

Create/link a Vercel project for repository `planetbintang/.L`, root directory `vendordomain/backend`, production branch `io`. The function is `api/hosting/[...route].mjs`; public endpoint path is `/api/hosting/*`.

After adding `DATABASE_URL` and applying migrations, verify health, registration, session, service creation, REIC file mirroring, authenticated `/admin/cip/overview`, Owner/Admin access control and cross-tenant isolation. Set the VendorDomain frontend API base to the deployed URL ending in `/api/hosting`.

## Security and boundaries

- Passwords use Node.js scrypt with unique random salt.
- Session tokens are random 256-bit values; only SHA-256 token hashes are persisted.
- API operations are tenant-scoped and writes check membership role.
- Request body limit: 1 MiB; REIC file content limit: 512 KiB.
- Exact-origin CORS allow-list. Add rate limiting, email verification, password recovery, MFA and abuse monitoring before broad public registration.
- File Manager stores text/REIC records and metadata in PostgreSQL. Binary uploads and actual website hosting require a separate object-storage and deployment adapter.
- Registration creates an account and workspace; it does not provision a domain, DNS zone, VM, database service, mail server or hosting container.

## SSL & Security API

Apply migration `migrations/005_ssl_security.sql` after migrations 001–004. Authenticated tenant-scoped endpoints are `GET/POST /api/hosting/ssl/{module-slug}` and `PUT/DELETE /api/hosting/ssl/{module-slug}/{resource-id}` for module slugs 101–125. Writes require an Owner/Admin/Operator role via the existing role guard. Records are stored in PostgreSQL and mirrored to the tenant File Manager namespace. These endpoints store metadata drafts only; they do not issue certificates, execute ACME challenges, install certificates, change TLS settings, or modify server configuration. Secret-like fields and PEM/private-key material are rejected.

## Active Systems 001–125

Apply `migrations/006_active_systems_001_125.sql`. Authenticated tenant-scoped endpoints: `GET/POST /api/hosting/systems/{001..125}` and `PUT/DELETE /api/hosting/systems/{001..125}/{uuid}`. Writes use the existing role guard. Data is stored in PostgreSQL and mirrored to the tenant File Manager. This is metadata/draft CRUD, not a live registrar, DNS, CA, or hosting mutation adapter.


## API & Developer 201–225

Apply `migrations/009_api_developer_201_225.sql` after migration 008. This expands the tenant-scoped system registry to feature codes 001–225. API & Developer modules 201–225 use the existing authenticated `/api/hosting/systems/{code}` routes; records are stored in PostgreSQL and mirrored into the tenant REIC File Manager. These routes manage metadata/drafts only and do not execute registrar, IANA, APNIC, PANDI, gateway, or provider-side changes.
