# REIC Integration Runtime — Systems 31–50

This package adds an executable, dependency-injected integration layer for the 19 specified systems (31–45 and 47–50). System 46 remains reserved.

- **Service registry and hub:** only explicitly registered adapters can be invoked.
- **Policy engine:** deny-by-default capability checks; role grants are supplied by application configuration.
- **Audit ledger:** append-only SHA-256 chained events through an injected persistence callback. Durable restart-safe history requires RILEMANAGER persistence.
- **Artifact loader:** parses JSON in .reicdb and .reicg; treats .reicjs as inert source metadata and never evaluates custom extensions.
- **Quality gate:** syntax, integrity, and authorization checks must pass by default.
- **Deployment gate:** requires permission, passing quality report, explicit human approval, and an injected deployment adapter.
- **Resource budget and event router:** bounded reservations and isolated asynchronous event delivery.

The [Systems 41–50 dashboard](../../presentation/41-50/index.html) presents the registered control, security, quality, monitoring, administration, and evolution systems. The central registry is authoritative; the dashboard does not mark adapters as connected merely because a system is listed.

The package does not itself access providers, browsers, DNS, external networks, or production files. The deployment adapter must implement real checkpoint and rollback. Production activation requires configured policies, durable audit persistence, concrete adapters, tests, and reviewed deployment configuration. Do not grant wildcard capabilities to untrusted callers.
