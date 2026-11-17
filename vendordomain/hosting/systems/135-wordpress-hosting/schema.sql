-- Reviewed migration only; trusted server sets tenant context.
CREATE TABLE IF NOT EXISTS hosting_wordpress_hosting (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, resource_ref varchar(160) NOT NULL, status varchar(24) NOT NULL DEFAULT 'draft', payload jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_host_135_tenant ON hosting_wordpress_hosting(tenant_id,created_at DESC);
ALTER TABLE hosting_wordpress_hosting ENABLE ROW LEVEL SECURITY;
