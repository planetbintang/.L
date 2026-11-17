-- Expand the existing tenant-scoped system records to cover the full legacy 001–175 catalog.
ALTER TABLE vendordomain_system_records DROP CONSTRAINT IF EXISTS vendordomain_system_records_feature_code_check;
ALTER TABLE vendordomain_system_records ADD CONSTRAINT vendordomain_system_records_feature_code_check CHECK (feature_code BETWEEN 1 AND 175);
CREATE INDEX IF NOT EXISTS vendordomain_system_records_tenant_feature_idx ON vendordomain_system_records(tenant_id,feature_code,updated_at DESC);
