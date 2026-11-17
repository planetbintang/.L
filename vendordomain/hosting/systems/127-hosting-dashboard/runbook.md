# 127 — Hosting Dashboard

Ringkasan kesehatan dan resource hosting.

## Fungsi
Memantau CPU, RAM, storage, bandwidth, dan status.

## Produksi
- Default DENY; server wajib memvalidasi actor, tenant, resource, dan action.
- Mutasi provider memerlukan approval sekali pakai dan audit.
- Secret hanya di secret manager server.
- PostgreSQL RLS wajib untuk isolasi tenant.
- Production-ready setelah adapter provider, CI, backup/restore, dan security test lulus.
