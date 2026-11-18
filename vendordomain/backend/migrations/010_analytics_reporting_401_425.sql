-- Analytics & Reporting 401-425: enable tenant-scoped module records.
-- The shared systems API already enforces authenticated sessions, tenant scope,
-- server-side role checks, audit events, and secret-field rejection.
-- This migration extends the feature-code constraint without changing existing rows.
ALTER TABLE vendordomain_system_records
  DROP CONSTRAINT IF EXISTS vendordomain_system_records_feature_code_check;
ALTER TABLE vendordomain_system_records
  ADD CONSTRAINT vendordomain_system_records_feature_code_check
  CHECK (feature_code BETWEEN 1 AND 500);
CREATE INDEX IF NOT EXISTS vendordomain_system_records_analytics_idx
  ON vendordomain_system_records (tenant_id, feature_code, updated_at DESC)
  WHERE feature_code BETWEEN 401 AND 425;
