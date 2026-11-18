-- Enable authenticated, tenant-scoped VendorDomain system records 401–500.
-- Apply after migrations 001–011 (respect the separate 002 migration names).
ALTER TABLE vendordomain_system_records DROP CONSTRAINT IF EXISTS vendordomain_system_records_feature_code_check;
ALTER TABLE vendordomain_system_records ADD CONSTRAINT vendordomain_system_records_feature_code_check CHECK (feature_code BETWEEN 1 AND 500);
CREATE INDEX IF NOT EXISTS vendordomain_system_records_advanced_idx ON vendordomain_system_records (tenant_id, feature_code, updated_at DESC) WHERE feature_code BETWEEN 401 AND 500;
