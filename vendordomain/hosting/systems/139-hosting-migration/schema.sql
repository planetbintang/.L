-- Reviewed migration only; trusted server sets tenant context.
CREATE TABLE IF NOT EXISTS hosting_hosting_migration (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, resource_ref varchar(160) NOT NULL, status varchar(24) NOT NULL DEFAULT 'draft', payload jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_host_139_tenant ON hosting_hosting_migration(tenant_id,created_at DESC);
ALTER TABLE hosting_hosting_migration ENABLE ROW LEVEL SECURITY;
