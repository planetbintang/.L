-- Reviewed migration only; trusted server sets tenant context.
CREATE TABLE IF NOT EXISTS hosting_bandwidth_management (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, resource_ref varchar(160) NOT NULL, status varchar(24) NOT NULL DEFAULT 'draft', payload jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_host_144_tenant ON hosting_bandwidth_management(tenant_id,created_at DESC);
ALTER TABLE hosting_bandwidth_management ENABLE ROW LEVEL SECURITY;
