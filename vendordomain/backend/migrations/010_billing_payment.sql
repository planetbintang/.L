-- VendorDomain Billing & Payment foundation (tenant-scoped).
CREATE TABLE IF NOT EXISTS billing_module_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), feature_code integer NOT NULL CHECK(feature_code BETWEEN 351 AND 375),
 title varchar(180) NOT NULL, detail text NOT NULL DEFAULT '', status varchar(16) NOT NULL CHECK(status IN ('draft','pending','review','archived')),
 currency char(3) NOT NULL DEFAULT 'IDR', amount_minor bigint CHECK(amount_minor IS NULL OR amount_minor>=0),
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS billing_module_records_tenant_feature_idx ON billing_module_records(tenant_id,feature_code,updated_at DESC);
CREATE TABLE IF NOT EXISTS billing_price_catalog (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), item_code varchar(80) NOT NULL, name varchar(180) NOT NULL,
 category varchar(24) NOT NULL CHECK(category IN ('domain','hosting','ssl','api','infrastructure','premium')),
 currency char(3) NOT NULL, amount_minor bigint NOT NULL CHECK(amount_minor>=0),
 billing_period varchar(12) NOT NULL CHECK(billing_period IN ('once','monthly','yearly','usage')),
 status varchar(16) NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,item_code)
);
CREATE TABLE IF NOT EXISTS billing_invoices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), invoice_number varchar(48) NOT NULL,
 status varchar(16) NOT NULL CHECK(status IN ('draft','issued','paid','overdue','cancelled')),
 currency char(3) NOT NULL, subtotal_minor bigint NOT NULL CHECK(subtotal_minor>=0), tax_minor bigint NOT NULL DEFAULT 0 CHECK(tax_minor>=0),
 total_minor bigint NOT NULL CHECK(total_minor>=0), due_at timestamptz, issued_at timestamptz,
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,invoice_number), UNIQUE(tenant_id,id)
);
CREATE INDEX IF NOT EXISTS billing_invoices_tenant_status_idx ON billing_invoices(tenant_id,status,created_at DESC);
CREATE TABLE IF NOT EXISTS billing_invoice_lines (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 invoice_id uuid NOT NULL, description varchar(240) NOT NULL, quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 10000),
 unit_amount_minor bigint NOT NULL CHECK(unit_amount_minor>=0), line_total_minor bigint NOT NULL CHECK(line_total_minor>=0),
 created_at timestamptz NOT NULL DEFAULT now(), FOREIGN KEY(tenant_id,invoice_id) REFERENCES billing_invoices(tenant_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS billing_payment_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 invoice_id uuid NOT NULL, created_by uuid NOT NULL REFERENCES users(id), provider varchar(40) NOT NULL DEFAULT 'unconfigured',
 provider_reference varchar(160), status varchar(20) NOT NULL CHECK(status IN ('pending','authorized','settled','failed','cancelled','refund_pending','refunded')),
 amount_minor bigint NOT NULL CHECK(amount_minor>0), currency char(3) NOT NULL, idempotency_key varchar(120) NOT NULL,
 provider_metadata jsonb NOT NULL DEFAULT '{}'::jsonb, verified_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(), FOREIGN KEY(tenant_id,invoice_id) REFERENCES billing_invoices(tenant_id,id),
 UNIQUE(tenant_id,idempotency_key), UNIQUE(tenant_id,id)
);
CREATE INDEX IF NOT EXISTS billing_payment_attempts_tenant_status_idx ON billing_payment_attempts(tenant_id,status,created_at DESC);
CREATE TABLE IF NOT EXISTS billing_refund_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 payment_attempt_id uuid NOT NULL, created_by uuid NOT NULL REFERENCES users(id), amount_minor bigint NOT NULL CHECK(amount_minor>0),
 currency char(3) NOT NULL, reason varchar(500) NOT NULL, status varchar(20) NOT NULL CHECK(status IN ('requested','approved','rejected','processing','refunded')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(tenant_id,payment_attempt_id) REFERENCES billing_payment_attempts(tenant_id,id)
);
CREATE TABLE IF NOT EXISTS billing_coupons (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), code varchar(40) NOT NULL,
 discount_type varchar(8) NOT NULL CHECK(discount_type IN ('percent','fixed')), discount_value bigint NOT NULL CHECK(discount_value>0),
 currency char(3) NOT NULL DEFAULT 'IDR', starts_at timestamptz, ends_at timestamptz,
 max_redemptions integer CHECK(max_redemptions IS NULL OR max_redemptions>0),
 status varchar(16) NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')), created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,code)
);
CREATE TABLE IF NOT EXISTS billing_tax_profiles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), name varchar(120) NOT NULL, country_code char(2) NOT NULL DEFAULT 'ID',
 tax_rate_bps integer NOT NULL CHECK(tax_rate_bps BETWEEN 0 AND 10000), is_default boolean NOT NULL DEFAULT false,
 status varchar(16) NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS billing_tax_profiles_one_default_idx ON billing_tax_profiles(tenant_id) WHERE is_default=true;
CREATE TABLE IF NOT EXISTS billing_ledger_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 invoice_id uuid, payment_attempt_id uuid, entry_type varchar(24) NOT NULL CHECK(entry_type IN ('invoice_issued','payment_settled','refund_settled','adjustment')),
 direction varchar(6) NOT NULL CHECK(direction IN ('debit','credit')), amount_minor bigint NOT NULL CHECK(amount_minor>0),
 currency char(3) NOT NULL, source_reference varchar(160) NOT NULL, metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(tenant_id,invoice_id) REFERENCES billing_invoices(tenant_id,id),
 FOREIGN KEY(tenant_id,payment_attempt_id) REFERENCES billing_payment_attempts(tenant_id,id)
);
CREATE INDEX IF NOT EXISTS billing_ledger_tenant_created_idx ON billing_ledger_entries(tenant_id,created_at DESC);
CREATE OR REPLACE FUNCTION billing_ledger_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'billing ledger entries are append-only'; END;
$$;
DROP TRIGGER IF EXISTS billing_ledger_no_update_delete ON billing_ledger_entries;
CREATE TRIGGER billing_ledger_no_update_delete BEFORE UPDATE OR DELETE ON billing_ledger_entries FOR EACH ROW EXECUTE FUNCTION billing_ledger_immutable();
