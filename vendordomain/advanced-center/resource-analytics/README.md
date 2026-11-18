# 420 · Resource Analytics

Analisis alokasi dan kapasitas resource.

Uses the existing authenticated tenant-scoped `/api/hosting/systems/420` endpoint and `vendordomain_system_records` PostgreSQL table. Login session is read from `sessionStorage.vd-account-session`; API base from `localStorage.vd-portal-api`. Live provider telemetry is not fabricated.
