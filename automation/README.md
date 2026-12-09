# PlanetBintang .L Workflow Control Plane

Branch: `io`  
Active GitHub Actions workflows: **100**

## Control registry

- `automation/registry/workflow-registry.json`: authoritative index of the 100 active workflows.
- `data/git-feature-catalog.json`: feature catalog (1,500 entries declared in the current catalog).
- `data/system-registry.json`: route/module source registry.
- `automation/records/changes.jsonl`: append-only change event history.
- `automation/reports/maintenance/`: generated audit reports.
- `automation/catalogs/`: generated metadata indexes.

## Controlled repair policy

1. Inventory and audit are read-only against application source.
2. Findings are recorded with file path, severity, and evidence.
3. Automatic changes are restricted to explicit allowlisted, reversible changes with tests.
4. Any delete, overwrite, security-sensitive change, deployment change, or broad refactor requires human approval.
5. Keep a pre-change snapshot/diff and append a record to the audit log.
6. A failed validation blocks publication; do not report a repair as complete until checks pass.

## Large repository inventory

`scripts/repository-inventory.mjs` streams tracked Git paths using `git ls-tree -r -z`. It does not read all file contents or retain the entire path list in memory. It writes a compact report with tracked-file count, extension/top-level summaries, and a SHA-256 digest of the ordered path list.

The requested **1,800,000+ files** is a target threshold. The generated report states the actual tracked count and whether that threshold has been reached; it never fabricates the count. Detailed file-content analysis must run in bounded batches against changed files or explicitly selected modules.

## Legacy workflow preservation

Two retired-from-Actions workflow files are retained byte-for-byte under `automation/legacy-workflows/`:
- `vendor-analytics-hidden-name.yml` (duplicate/hidden-name analytics validator; active equivalent remains `.github/workflows/analytics-validation.yml`).
- `ibm-iks-manual.yml` (legacy IBM IKS workflow; manually gated and unrelated to current Pages release path).

They are preserved as source archives and are no longer discovered/executed as Actions workflows.

## Operational limits

GitHub Actions is not a persistent agent or database. It executes bounded jobs, stores artifacts for a limited retention period, and commits compact summaries. A live AI repair agent, durable queue, or server-side service requires separately provisioned infrastructure and credentials.
