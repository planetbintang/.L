-- Reviewed migration only; trusted server sets tenant context.
CREATE TABLE IF NOT EXISTS hosting_hosting_suspension (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, resource_ref varchar(160) NOT NULL, status varchar(24) NOT NULL DEFAULT 'draft', payload jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_host_140_tenant ON hosting_hosting_suspension(tenant_id,created_at DESC);
ALTER TABLE hosting_hosting_suspension ENABLE ROW LEVEL SECURITY;
