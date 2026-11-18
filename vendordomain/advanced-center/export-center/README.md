# 423 · Export Center

Ekspor data berdasarkan filter.

Uses the existing authenticated tenant-scoped `/api/hosting/systems/423` endpoint and `vendordomain_system_records` PostgreSQL table. Login session is read from `sessionStorage.vd-account-session`; API base from `localStorage.vd-portal-api`. Live provider telemetry is not fabricated.
