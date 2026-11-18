# 407 · SSL Analytics

Analisis status dan masa aktif sertifikat.

Uses the existing authenticated tenant-scoped `/api/hosting/systems/407` endpoint and `vendordomain_system_records` PostgreSQL table. Login session is read from `sessionStorage.vd-account-session`; API base from `localStorage.vd-portal-api`. Live provider telemetry is not fabricated.
