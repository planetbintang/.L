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

## Billing & Payment 351–375 — production activation

The Billing & Payment workspace is mounted in the VendorDomain dashboard at `/billing-payment/index.html` and contains 25 menu modules (351–375), each with 10 physical REIC assets (2 REIC, 2 REICSS, 2 REICJS, 2 REICDB, 2 REICG). The dashboard registry is the shared menu source; all billing records are tenant-scoped and require the Portal VendorDomain bearer session.

Apply the billing migrations after the existing core/account migrations:

1. `migrations/010_billing_payment.sql`
2. `migrations/010_billing_payment_351_375.sql`
3. `migrations/011_billing_payment_runtime_reconcile.sql`

Required backend configuration:

- `DATABASE_URL` — PostgreSQL/Neon connection string, stored as a Vercel Secret.
- `HOSTING_ALLOWED_ORIGINS` — exact allowed frontend origins.
- `MIDTRANS_SERVER_KEY` — Midtrans server key, stored only as a Vercel Secret.
- `MIDTRANS_IS_PRODUCTION` — set to `true` only after Midtrans production account approval and end-to-end verification; otherwise the adapter uses sandbox.
- `MIDTRANS_ENABLED_METHODS` — comma-separated payment method codes enabled for the tenant-facing provider configuration.

Configure the Midtrans notification URL as `https://<backend-host>/api/hosting/billing/webhooks/midtrans`. The webhook verifies the Midtrans SHA-512 signature using a timing-safe comparison before changing payment state or posting an append-only ledger entry. Never mark an invoice paid from a browser redirect or client request.

Production acceptance checks: apply and verify all migrations; confirm `GET /health`; register/login a member; verify tenant isolation and Owner/Admin/Operator write permissions; create and issue an invoice; complete a sandbox payment; verify the signed webhook and ledger; test duplicate webhook delivery/idempotency; verify refund requests and audit events; then repeat the provider flow with the approved production credentials. Do not enable live payments until every check passes.

Operational boundaries: payment creation is disabled when `MIDTRANS_SERVER_KEY` is absent. Refund Manager records refund requests only; actual refund execution/reconciliation with the provider is not yet implemented. User balances and deposits are not bank-held funds and must not be represented as withdrawable money. Financial reports are derived from tenant ledger records; reconcile them against provider settlement reports before accounting use.

Domain registry responsibilities remain separate from billing: IANA provides root/TLD and RDAP bootstrap data; APNIC manages regional IP address and ASN resources; PANDI manages the `.id` namespace. Actual domain registration, renewal, transfer and availability transactions require an authorized registrar/API partner and are not created by these registry lookups.



## Domain Marketplace workspace API

Apply `migrations/013_marketplace_domain_requests.sql` after migrations 001–012. The authenticated tenant-scoped endpoints are:
- `GET /api/hosting/account/domains` — list saved domain request drafts for the active workspace.
- `POST /api/hosting/account/domains` — create a validated domain draft; requires Owner/Admin/Operator.
- `DELETE /api/hosting/account/domains/{uuid}` — cancel a draft; requires Owner/Admin/Operator.

Drafts are stored in `marketplace_domain_requests`, mirrored to the tenant File Manager under `hosting/accounts/domains/{tenant-id}/`, and audited. The API rejects duplicate active domain names within the same tenant. It does not check availability, quote a price, register, renew, transfer, reserve, or broker a domain. Those actions require an authorized registrar adapter and explicit approval. The Marketplace browser client can use the existing `/api/hosting` base URL and the existing `vd-account-session` bearer token.

Run `npm run verify:marketplace` from this backend directory to check the Marketplace 051–075 file registry. Apply the SQL migration to the configured PostgreSQL database before using these endpoints.


## Marketplace Domain Workspace

Apply `migrations/013_marketplace_domain_requests.sql` after the core tenant/account migrations (001–003) and before enabling Marketplace domain drafts. The tenant-scoped endpoints are:
- `GET /api/hosting/account/domains` — list the active workspace's non-cancelled domain drafts.
- `POST /api/hosting/account/domains` — create a registration-review draft only.
- `PATCH /api/hosting/account/domains/{uuid}` — update the draft notes (maximum 2,000 characters).
- `DELETE /api/hosting/account/domains/{uuid}` — cancel a draft.

Writes require Owner/Admin/Operator membership. The active-domain unique index is the concurrency guard; a duplicate-key race is returned as HTTP 409. Database rows, File Manager REIC mirrors, and create/update audit events are written in the same transaction. The API does not query registrar availability, reserve names, register, renew, transfer, broker, or charge for domains. RDAP/WHOIS data is informational only. A real registrar adapter, server-side credentials, ownership/approval policy, and provider-specific tests are required before any live operation can be enabled.

Run `npm test` from this backend directory after applying migration 013 in the configured database.
