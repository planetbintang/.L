# 132 — Managed Hosting

Layanan hosting terkelola dan SLA.

## Fungsi
Mengatur cakupan, jadwal, dan eskalasi.

## Produksi
- Default DENY; server wajib memvalidasi actor, tenant, resource, dan action.
- Mutasi provider memerlukan approval sekali pakai dan audit.
- Secret hanya di secret manager server.
- PostgreSQL RLS wajib untuk isolasi tenant.
- Production-ready setelah adapter provider, CI, backup/restore, dan security test lulus.
