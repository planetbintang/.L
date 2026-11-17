-- VendorDomain SSL & Security tenant-scoped metadata storage.
-- This migration deliberately stores references and metadata only, never private-key material.
CREATE TABLE IF NOT EXISTS ssl_security_resources (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 feature_code integer NOT NULL CHECK (feature_code BETWEEN 101 AND 125),
 resource_name text NOT NULL CHECK (length(resource_name) BETWEEN 1 AND 253),
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','review','archived')),
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ssl_security_resources_tenant_feature_idx ON ssl_security_resources (tenant_id,feature_code,updated_at DESC);
CREATE INDEX IF NOT EXISTS ssl_security_resources_tenant_name_idx ON ssl_security_resources (tenant_id,resource_name);
