# 130 — VPS Hosting

Inventaris VPS dan siklus hidup instance.

## Fungsi
Mengelola instance, CPU, RAM, disk, dan status.

## Produksi
- Default DENY; server wajib memvalidasi actor, tenant, resource, dan action.
- Mutasi provider memerlukan approval sekali pakai dan audit.
- Secret hanya di secret manager server.
- PostgreSQL RLS wajib untuk isolasi tenant.
- Production-ready setelah adapter provider, CI, backup/restore, dan security test lulus.
