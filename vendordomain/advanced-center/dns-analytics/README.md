# 406 · DNS Analytics

Analisis query dan performa DNS.

Uses the existing authenticated tenant-scoped `/api/hosting/systems/406` endpoint and `vendordomain_system_records` PostgreSQL table. Login session is read from `sessionStorage.vd-account-session`; API base from `localStorage.vd-portal-api`. Live provider telemetry is not fabricated.
