# 126 — Hosting Center

Pusat pengelolaan layanan hosting.

## Fungsi
Mengelola inventaris layanan hosting lintas tenant.

## Produksi
- Default DENY; server wajib memvalidasi actor, tenant, resource, dan action.
- Mutasi provider memerlukan approval sekali pakai dan audit.
- Secret hanya di secret manager server.
- PostgreSQL RLS wajib untuk isolasi tenant.
- Production-ready setelah adapter provider, CI, backup/restore, dan security test lulus.
