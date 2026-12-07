-- VendorDomain Marketplace: tenant-scoped domain request drafts.
-- This table stores workspace intent only. It does not register, renew, transfer,
-- reserve, or check availability with any registrar.
CREATE TABLE IF NOT EXISTS marketplace_domain_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  domain_name text NOT NULL CHECK (length(domain_name) BETWEEN 3 AND 253),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','review','availability_pending','registration_pending','transfer_pending','cancelled')),
  request_type text NOT NULL DEFAULT 'registration_review'
    CHECK (request_type IN ('registration_review','transfer_review','renewal_review','broker_review')),
  source text NOT NULL DEFAULT 'domain-marketplace'
    CHECK (length(source) BETWEEN 1 AND 80),
  notes text NOT NULL DEFAULT '' CHECK (length(notes) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS marketplace_domain_requests_active_unique
  ON marketplace_domain_requests (tenant_id, lower(domain_name))
  WHERE status <> 'cancelled';
CREATE INDEX IF NOT EXISTS marketplace_domain_requests_tenant_updated
  ON marketplace_domain_requests (tenant_id, updated_at DESC);
