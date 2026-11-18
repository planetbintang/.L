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


## Email & Communication 176–200

Apply `migrations/007_email_communication_176_200.sql` after migrations 001–006 before enabling the Email & Communication workspace. The authenticated tenant-scoped API is:
- `GET/POST /api/hosting/email/{176..200}`
- `PUT/DELETE /api/hosting/email/{176..200}/{uuid}`

Each record is isolated by `tenant_id`, requires the existing bearer session, checks Owner/Admin/Operator write roles, rejects credential-like metadata, mirrors a REIC record into the tenant File Manager, and writes an audit event. This API is metadata/workspace CRUD; it does not create mailboxes, deliver messages, migrate mail, or operate an SMTP/IMAP/POP3 server.

The 25 module workspaces and their 250 physical REIC files are in `vendordomain/email-communication/modules/`. Run `npm run verify:email` from this backend directory before release. The verifier checks every module file, dashboard feature links, API route, and migration.

For production mail operations, configure an approved server-side email provider adapter, domain ownership verification, SPF/DKIM/DMARC validation, secret manager, rate/abuse controls, bounce/complaint processing, and monitoring. Provider credentials must never be stored in browser storage or module metadata. Keep sending and mailbox provisioning disabled until those controls and provider tests pass.


## Billing & Payment 351–375

Apply these migrations in this exact order after 009: `010_billing_payment.sql`, `010_billing_payment_351_375.sql`, then `011_billing_payment_runtime_reconcile.sql`. The final migration reconciles the legacy invoice and ledger columns with the active tenant API schema. The authenticated tenant-scoped API is:
- `GET /api/hosting/billing/summary`
- `GET/POST /api/hosting/billing/invoices` — invoice drafts; line totals are calculated server-side.
- `GET/POST /api/hosting/billing/payments` — creates an idempotent pending attempt only; it does not charge a customer.
- `GET/POST /api/hosting/billing/refunds` — Owner/Admin requests only against a verified settled payment; no bank refund is executed.
- `GET/POST /api/hosting/billing/prices`, `/tax`, and `/coupons` — tenant-scoped catalog, tax-profile, and coupon records.
- `GET/POST /api/hosting/billing/{351..375}` — tenant-scoped module records mirrored to File Manager REIC.

All write endpoints require Owner/Admin/Operator membership (refund requests require Owner/Admin). Payment credentials are never accepted in module metadata. Midtrans Snap session creation is implemented but remains disabled until `MIDTRANS_SERVER_KEY` is configured in the backend environment. Set `MIDTRANS_IS_PRODUCTION=false` for sandbox or `true` only after merchant production approval. Configure the Midtrans notification URL to `/api/hosting/billing/webhooks/midtrans`. The webhook verifies the provider signature and amount before marking an invoice paid. Refunds are recorded as requests only; no automatic refund is issued. Tax profiles and coupons are tenant configuration records and are not tax filings or applied discounts until an order/pricing workflow explicitly consumes them. No registrar purchase or payout is performed.

Run `npm test` from this backend directory. Apply the migration to the configured Neon/PostgreSQL database before using Billing API routes.


## Advanced Systems 401–500 — tenant-scoped records

Apply `migrations/012_advanced_systems_401_500.sql` after migrations 001–011. The authenticated API now accepts feature codes 401–500 at `GET/POST /api/hosting/systems/{401..500}` and `PUT/DELETE /api/hosting/systems/{401..500}/{uuid}`. Records are stored in PostgreSQL, scoped to the active tenant, mirrored to File Manager REIC paths, and audited through the existing route. These endpoints manage metadata and workflow drafts only; they do not perform registrar, DNS, APNIC, IANA, PANDI, payment, or external infrastructure mutations.

For member access, configure `DATABASE_URL` in the backend environment, apply migration 012 after the existing migrations, deploy the Hosting API, and configure the VendorDomain frontend API base. The Analytics & Reporting pages (401–425) are now wired to this authenticated API. They read and write tenant-scoped records through `/api/hosting/systems/{401..425}` using the existing `sessionStorage.vd-account-session` bearer session and `localStorage.vd-portal-api` base URL. The shared PostgreSQL table, server-side role guard, tenant isolation, secret-field rejection, File Manager mirroring and audit are handled by the existing API. Actual visitor, DNS, SSL, hosting, revenue and security telemetry still requires verified source adapters; record counts must not be presented as live provider telemetry. Provider credentials must remain server-side, and each provider adapter requires separate authorization and security review.


## Analytics & Reporting 401–425

The 25 Analytics & Reporting workspaces use the shared authenticated, tenant-scoped `GET/POST /api/hosting/systems/{401..425}` and `PUT/DELETE /api/hosting/systems/{401..425}/{uuid}` API. The existing system-record API enforces bearer sessions, tenant isolation, Owner/Admin/Operator write roles, audit events, and rejection of secret-like metadata. Apply `migrations/010_analytics_reporting_401_425.sql` after migrations 001–009; it extends the feature-code constraint to the registered 1–500 directory and adds an analytics query index. Analytics pages read and write tenant records through the configured `/api/hosting` base and do not treat browser-local drafts as shared production data.

Analytics data is only as live as the connected source records and provider telemetry. No visitor tracking, registrar inventory, DNS query feed, hosting metrics, billing events, or security telemetry is fabricated. Configure and validate the relevant source adapters before treating reports as operational metrics. IANA supplies root-zone/TLD reference data, APNIC supplies Internet number/ASN context, and PANDI governs the `.id` namespace; none is a universal domain registration API.


## User & Access Management 326–350

Apply `migrations/013_user_access_326_350.sql` after the existing platform migrations (including 012). This migration adds tenant-scoped user groups and memberships, configurable role-permission documents, login-event history, email-verification state, and MFA/recovery token storage tables.

Authenticated endpoints use the existing `/api/hosting` base and bearer session:
- `GET /account/members`, `PUT /account/members/{user-id}/role`
- `GET/POST /account/groups`, `POST /account/groups/{group-id}/members`, `DELETE /account/groups/{group-id}`
- `GET/PUT /account/roles` — owner-controlled permission policy; API checks `users_read` and `users_write` for the relevant directory, membership, group, session, and audit routes.
- `GET /account/directory?type=administrator|staff|customer|reseller|partner|enterprise`
- `GET /account/sessions`, `DELETE /account/sessions/{session-id}`
- `GET /account/login-history`, `GET /account/access-logs`
- `GET /account/preferences`, `PUT /account/preferences`
- `GET /account/verification`, `GET /account/authentication`, `GET /account/mfa`, `GET /account/password-policy`
- `POST /account/password`

Login success/failure events are recorded with a timestamp, user agent, and request IP metadata. Failed attempts without an authenticated tenant remain unassigned to a tenant and are not exposed through tenant audit views. Group membership and session queries are constrained to the authenticated tenant. Owner/admin access is additionally constrained by the tenant role-permission policy.

Important production boundaries:
- Email verification delivery and account-recovery token delivery are not enabled until a transactional email provider and verified sender are configured. The corresponding request routes return HTTP 503 rather than claiming delivery.
- MFA enrollment is not enabled until encrypted TOTP secret storage, TOTP verification, and recovery-code delivery are configured. The API reports MFA as disabled and does not present an unverified enrollment as active.
- The role-permission document is checked for User Access API routes; it does not automatically override authorization in every other VendorDomain subsystem. Those modules continue to use their existing role guards.
- Staff/customer/reseller/partner/enterprise directory categories use the tenant user's `profile.accountType` classification. Unclassified accounts are shown as administrator (owner/admin) or customer; classification is not inferred from an email address.
- Apply migrations to the configured PostgreSQL database before enabling these endpoints. Run `node --check vendordomain/user-access/app.js`, `node --check 'vendordomain/backend/api/hosting/[...route].mjs'`, the User Access 25×10 verifier, and the backend test suite before release.
