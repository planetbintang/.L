# VendorDomain Advanced Systems Center 401–500

100 modules are grouped into Analytics & Reporting, Support & Customer Service, System & Administration, and Integration & Advanced Services. The existing VendorDomain dashboard links to this workspace, and the feature directory routes IDs 401–500 into their module pages.

## Physical module file contract
Minimum: 10 physical files per module. Analytics 401–425 each contain the full 11-file contract: `index.html`, `module.reic`, `module.reicss`, `module.reicjs`, `module.reicdb`, `module.reicg`, `api.reic`, `permissions.reic`, `tests.reic`, `README.md`, and `migration.sql`.

The manifest records 1,100 as the target count for all 100 modules. A repository-tree audit verified all 25 Analytics & Reporting directories (401–425): each contains the full 11 required artifacts and additional existing REIC files (283 physical files total across those 25 directories). The automated check is `scripts/verify-vendordomain-analytics-401-425.mjs`, enforced by `.github/workflows/verify-vendordomain-analytics.yml`. The remaining 75 modules still require their own audit.

## Analytics API connection
Modules 401–425 use the existing authenticated `GET/POST /api/hosting/systems/{401..425}` and `PUT/DELETE /api/hosting/systems/{401..425}/{uuid}` endpoints. The UI reads the Portal's `sessionStorage.vd-account-session` bearer session and `localStorage.vd-portal-api` base URL. Records are stored in the shared tenant-scoped `vendordomain_system_records` PostgreSQL table, subject to server-side role checks and audit. Apply backend migrations `010_analytics_reporting_401_425.sql` and `012_advanced_systems_401_500.sql` in the documented order before enabling the production API.

## Production boundary
GitHub Pages serves the static interface; authenticated member records are persisted by the existing VendorDomain backend, not browser localStorage. Live traffic, DNS query, SSL, hosting, revenue, and security telemetry still requires verified provider/source adapters. Provider operations are not enabled by these metadata workspaces.

IANA root-zone data is authoritative for TLD delegations. APNIC manages IPv4, IPv6, ASN and related Internet number resources in Asia Pacific; it is not a domain registrar. PANDI manages the .id registry under the Shared Registry System, while registrations are handled by accredited registrars.

Privileged DNS, registrar, billing, account, and infrastructure mutations must run only through authorized server-side connectors with explicit confirmation.
