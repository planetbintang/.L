-- VendorDomain DNS Management persistent tenant data.
CREATE TABLE IF NOT EXISTS dns_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  name text NOT NULL,
  primary_ns text,
  secondary_ns text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','active','error')),
  provider text NOT NULL DEFAULT 'manual',
  provider_zone_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, name),
  UNIQUE (id, tenant_id)
);
CREATE INDEX IF NOT EXISTS dns_zones_tenant_updated_idx ON dns_zones (tenant_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS dns_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  zone_id uuid,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  host text NOT NULL,
  record_type text NOT NULL CHECK (record_type IN ('A','AAAA','CNAME','MX','TXT','NS','SRV','CAA','PTR','SOA')),
  value text NOT NULL,
  ttl integer NOT NULL DEFAULT 3600 CHECK (ttl BETWEEN 60 AND 86400),
  priority integer CHECK (priority IS NULL OR priority BETWEEN 0 AND 65535),
  status text NOT NULL DEFAULT 'Draft',
  provider_record_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT dns_records_zone_tenant_fk FOREIGN KEY (zone_id, tenant_id) REFERENCES dns_zones(id, tenant_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS dns_records_tenant_zone_idx ON dns_records (tenant_id, zone_id, created_at DESC);
CREATE INDEX IF NOT EXISTS dns_records_tenant_host_idx ON dns_records (tenant_id, host);
