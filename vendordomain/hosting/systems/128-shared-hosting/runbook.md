# 128 — Shared Hosting

Paket shared hosting dan akun pelanggan.

## Fungsi
Mengelola akun, paket, kuota, dan isolasi tenant.

## Produksi
- Default DENY; server wajib memvalidasi actor, tenant, resource, dan action.
- Mutasi provider memerlukan approval sekali pakai dan audit.
- Secret hanya di secret manager server.
- PostgreSQL RLS wajib untuk isolasi tenant.
- Production-ready setelah adapter provider, CI, backup/restore, dan security test lulus.
