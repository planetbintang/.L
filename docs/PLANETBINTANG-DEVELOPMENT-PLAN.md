# PLANETBINTANG — Universal Development Plan

## Operating rules

- Preserve all existing code, pages, routes, assets, data, and working integrations.
- Audit before editing. Prefer additive, reversible changes and small reviewed pull requests.
- Do not represent a mock, placeholder, unconfigured provider, or unavailable VPS as production-ready.
- Never commit credentials, access tokens, private keys, session secrets, or customer payment data.
- Production changes require authentication, role checks, audit events, backups, migration plans, health checks, and rollback.
- This repository workflow is for development and validation. The platform's own Deployment Center remains an application capability; GitHub Actions is not a runtime dependency for end users.
- Do not add Kimi AI or the retired `.AKC` package format.

## Product and runtime baseline

- Product: PLANETBINTANG web platform with Android-compatible and VPS-backed runtime paths.
- Runtime targets: Debian 13 VPS, Linux services, web/PWA surfaces, Android integration.
- Planning baseline supplied by the owner: 8 vCPU / 16 GB RAM. Provisioning and reachability must be verified independently before production claims.
- Backend languages: PHP and Node.js, with clear service boundaries.
- Data: REICDB as the product-facing data layer, backed by a documented relational persistence implementation, migrations, indexes, backup/restore and integrity checks.
- UI direction: modern, elegant white/blue visual system; responsive desktop and mobile layouts.
- Existing modules and historical formats must be discovered from the repository before changes. Do not replace working implementations merely to match this document.

## Workstreams and acceptance criteria

### 1. Universal System Control Center
- Unified dashboard for service health, queues, runtime, storage, users, domains, billing, security and automation.
- Real health checks and timestamps; distinguish healthy, degraded, unavailable, unconfigured and simulated states.
- Role-aware navigation and immutable audit history for privileged actions.

### 2. API Gateway and Token Manager
- Versioned API routes, request validation, rate limits, quotas, idempotency, structured errors and request IDs.
- Scoped tokens with expiry, rotation, revocation, hashed-at-rest storage and last-used metadata.
- Never expose provider secrets to browser clients or logs.

### 3. Domain Factory
- Architecture and quota model for up to 1,500 domain/subdomain slots.
- Domain lifecycle: request, ownership verification, DNS, TLS issuance/renewal, routing, suspension and release.
- Provider adapters must use official APIs and explicit credentials; manual DNS fallback must be documented.
- A slot is not a purchased/registered domain. Show registration, DNS and certificate states separately.

### 4. VPS and infrastructure control
- Debian 13 provisioning/runbook, SSH key-based access, least privilege, firewall, service manager, monitoring and patching.
- Do not run destructive provisioning or expose shell execution to ordinary users.
- Verify the actual VPS, IP, connectivity and provider permissions before enabling live controls.

### 5. File Manager and REIC filesystem
- Authenticated file operations, path confinement, ownership/permissions, quotas, upload limits, MIME validation and malware scanning integration.
- Preserve established directories and file formats; document REIC format parsers and compatibility.
- Prevent path traversal, symlink escapes and unsafe archive extraction.

### 6. REICDB
- Schema registry, migrations, relational constraints, transaction boundaries, backups, restore drills and integrity verification.
- Tenant/user isolation, parameterized queries, encryption for sensitive fields and data retention controls.
- Document storage adapter interfaces and actual backend implementation; do not claim a custom database engine without one.

### 7. Identity, users and RBAC
- Secure registration/login, session rotation, CSRF protection, secure cookies, password hashing, MFA-ready design and account recovery.
- Roles: owner, administrator, operator, developer, editor, billing and read-only; granular permissions per resource/action.
- GitHub OAuth and Alibaba Cloud RAM are optional external identity/provider integrations, configured only with verified credentials and callback URLs.

### 8. Billing and payments
- Official payment-provider adapters, signed webhook verification, idempotency, invoice/receipt records, refunds and reconciliation.
- Never store raw card numbers or CVV. No provider is marked active until credentials and live webhook verification succeed.

### 9. AI Coding Agent and Universal AI
- Provider-neutral model adapter, tool permission boundaries, task queue, human approval for risky changes, execution logs and budget/rate limits.
- Repository/file access is scoped; generated patches are tested and reviewed before merge.
- No hidden autonomous production writes.

### 10. OS Launcher, REIC Runtime and Linux Terminal
- Application registry, launch permissions, runtime lifecycle, process isolation and resource limits.
- Terminal sessions must be authenticated, time-limited, isolated and audited; never expose unrestricted host root shell to web users.
- Separate web runtime, Android client and VPS execution boundaries.

### 11. Browser, applications and mobile server
- Browser automation with domain allowlists, secret isolation, download/upload controls and user-visible activity logs.
- App catalog with real install/run capability states; no dead controls or fictitious installation status.
- Android/mobile server functions must disclose local-network, battery, storage and background-execution limitations.

### 12. File storage, backup and observability
- Storage quotas, lifecycle policy, checksums, versioning and recovery testing.
- Central logs, metrics, traces, alert rules, retention and redaction of personal data/secrets.
- Backup before migrations and privileged operations; document restore objectives.

### 13. Quality, security and release readiness
- Unit, integration, API, UI, migration and permission tests.
- Dependency and secret scanning, static analysis, linting and vulnerability triage.
- Accessibility, responsive layout, performance and browser compatibility checks.
- Deployment is a separate, explicitly approved operation with environment-specific gates and rollback.

## Five-hour automation session

The companion GitHub Actions workflow can run a manually requested 1–5 hour read-only audit cycle. It inventories repository files, records TODO/FIXME markers, detects common project manifests and runs only checks whose manifests are present. Reports are retained as workflow artifacts for 30 days.

This workflow does not itself write application features, provision a VPS, create registrar accounts, configure external payment providers, or deploy production. Those actions require implementation-specific credentials, permissions, tests and approvals. A passing inventory is not a production-completion claim.

## Suggested implementation order

1. Repository inventory and baseline tests.
2. Authentication, session security and RBAC.
3. REICDB schema/migrations, audit log and backup/restore.
4. API Gateway and token lifecycle.
5. File Manager and REIC filesystem safety.
6. Universal System Control Center and real health checks.
7. VPS control plane and infrastructure adapters.
8. Domain Factory and TLS/DNS provider adapters.
9. Billing adapters and webhook reconciliation.
10. AI agent, runtime, terminal, browser and mobile modules.
11. End-to-end tests, security review, documentation and staged release.

## Definition of done

A feature is complete only when its implementation exists, its UI is connected to a real backend, permissions are enforced server-side, success and failure states are observable, automated tests pass, documentation is current, and rollback/backup requirements are met. Unknown provider credentials or infrastructure are explicit blockers, not reasons to fabricate success.
