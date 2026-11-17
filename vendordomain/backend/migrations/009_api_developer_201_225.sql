-- Extend tenant-scoped active system records to API & Developer 201–225.
ALTER TABLE vendordomain_system_records DROP CONSTRAINT IF EXISTS vendordomain_system_records_feature_code_check;
ALTER TABLE vendordomain_system_records ADD CONSTRAINT vendordomain_system_records_feature_code_check CHECK (feature_code BETWEEN 1 AND 225);
CREATE INDEX IF NOT EXISTS vendordomain_system_records_api_developer_idx ON vendordomain_system_records(tenant_id,feature_code,updated_at DESC) WHERE feature_code BETWEEN 201 AND 225;
