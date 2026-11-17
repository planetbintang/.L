# 129 — Cloud Hosting

Kapasitas cloud, node, dan alokasi resource.

## Fungsi
Memetakan kapasitas melalui adapter provider.

## Produksi
- Default DENY; server wajib memvalidasi actor, tenant, resource, dan action.
- Mutasi provider memerlukan approval sekali pakai dan audit.
- Secret hanya di secret manager server.
- PostgreSQL RLS wajib untuk isolasi tenant.
- Production-ready setelah adapter provider, CI, backup/restore, dan security test lulus.
