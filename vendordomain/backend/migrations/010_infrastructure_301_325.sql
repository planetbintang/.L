-- Tenant-scoped metadata records for Server & Infrastructure 301–325.
-- Apply after migrations 001–009; this does not provision or mutate provider resources.
ALTER TABLE vendordomain_system_records DROP CONSTRAINT IF EXISTS vendordomain_system_records_feature_code_check;
ALTER TABLE vendordomain_system_records ADD CONSTRAINT vendordomain_system_records_feature_code_check CHECK (feature_code BETWEEN 1 AND 325);
CREATE INDEX IF NOT EXISTS vendordomain_system_records_infrastructure_idx ON vendordomain_system_records(tenant_id,feature_code,updated_at DESC) WHERE feature_code BETWEEN 301 AND 325;
