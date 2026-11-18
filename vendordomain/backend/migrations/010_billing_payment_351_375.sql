-- Billing & Payment 351–375; amounts are integer IDR rupiah.
CREATE TABLE IF NOT EXISTS billing_workspace_records (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,created_by uuid REFERENCES users(id) ON DELETE SET NULL,feature_code integer NOT NULL CHECK(feature_code BETWEEN 351 AND 375),resource_name text NOT NULL CHECK(length(resource_name) BETWEEN 1 AND 180),detail text NOT NULL DEFAULT '' CHECK(length(detail)<=2000),status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','active','disabled','archived')),amount_minor bigint CHECK(amount_minor IS NULL OR amount_minor BETWEEN 0 AND 9000000000000000),currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),metadata jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS billing_workspace_tenant_feature_idx ON billing_workspace_records(tenant_id,feature_code,updated_at DESC);
CREATE TABLE IF NOT EXISTS billing_invoices (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,created_by uuid REFERENCES users(id) ON DELETE SET NULL,invoice_number text NOT NULL,customer_name text NOT NULL CHECK(length(customer_name) BETWEEN 1 AND 180),customer_email text NOT NULL DEFAULT '',status text NOT NULL DEFAULT 'issued' CHECK(status IN ('draft','issued','pending','paid','overdue','cancelled','refunded')),currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),subtotal_minor bigint NOT NULL CHECK(subtotal_minor>=0),tax_minor bigint NOT NULL DEFAULT 0 CHECK(tax_minor>=0),total_minor bigint NOT NULL CHECK(total_minor>=0),due_at timestamptz,issued_at timestamptz NOT NULL DEFAULT now(),paid_at timestamptz,metadata jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(tenant_id,invoice_number));
CREATE INDEX IF NOT EXISTS billing_invoices_tenant_status_idx ON billing_invoices(tenant_id,status,created_at DESC);
CREATE TABLE IF NOT EXISTS billing_invoice_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,invoice_id uuid NOT NULL REFERENCES billing_invoices(id) ON DELETE CASCADE,description text NOT NULL CHECK(length(description) BETWEEN 1 AND 240),quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 1000000),unit_price_minor bigint NOT NULL CHECK(unit_price_minor>=0),line_total_minor bigint NOT NULL CHECK(line_total_minor>=0),created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS billing_invoice_items_invoice_idx ON billing_invoice_items(tenant_id,invoice_id);
CREATE TABLE IF NOT EXISTS billing_payments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,invoice_id uuid NOT NULL REFERENCES billing_invoices(id) ON DELETE CASCADE,provider text NOT NULL CHECK(provider IN ('midtrans')),provider_order_id text NOT NULL,provider_transaction_id text,payment_type text,status text NOT NULL CHECK(status IN ('pending','settlement','capture','deny','cancel','expire','failure')),amount_minor bigint NOT NULL CHECK(amount_minor>=0),currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),redirect_url text,provider_payload jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(tenant_id,provider_order_id));
CREATE INDEX IF NOT EXISTS billing_payments_tenant_status_idx ON billing_payments(tenant_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS billing_payments_invoice_idx ON billing_payments(tenant_id,invoice_id,created_at DESC);
CREATE TABLE IF NOT EXISTS billing_ledger_entries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,invoice_id uuid REFERENCES billing_invoices(id) ON DELETE SET NULL,payment_id uuid REFERENCES billing_payments(id) ON DELETE SET NULL,entry_type text NOT NULL CHECK(entry_type IN ('payment_received','refund_issued','invoice_issued','adjustment')),amount_minor bigint NOT NULL CHECK(amount_minor>=0),currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),source_reference text NOT NULL,metadata jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(tenant_id,source_reference));
CREATE INDEX IF NOT EXISTS billing_ledger_tenant_created_idx ON billing_ledger_entries(tenant_id,created_at DESC);

-- Tenant-scoped price catalog, tax, coupon and refund-request records.
CREATE TABLE IF NOT EXISTS billing_price_catalog (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), item_code varchar(80) NOT NULL, name varchar(180) NOT NULL,
 category varchar(24) NOT NULL CHECK(category IN ('domain','hosting','ssl','api','infrastructure','premium')),
 currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'), amount_minor bigint NOT NULL CHECK(amount_minor>=0),
 billing_period varchar(12) NOT NULL CHECK(billing_period IN ('once','monthly','yearly','usage')),
 status varchar(16) NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,item_code)
);
CREATE TABLE IF NOT EXISTS billing_tax_profiles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), name varchar(120) NOT NULL, country_code char(2) NOT NULL DEFAULT 'ID',
 tax_rate_bps integer NOT NULL CHECK(tax_rate_bps BETWEEN 0 AND 10000), is_default boolean NOT NULL DEFAULT false,
 status varchar(16) NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS billing_tax_profiles_one_default_idx ON billing_tax_profiles(tenant_id) WHERE is_default=true;
CREATE TABLE IF NOT EXISTS billing_coupons (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 created_by uuid NOT NULL REFERENCES users(id), code varchar(40) NOT NULL, discount_type varchar(8) NOT NULL CHECK(discount_type IN ('percent','fixed')),
 discount_value bigint NOT NULL CHECK(discount_value>0), currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),
 starts_at timestamptz, ends_at timestamptz, max_redemptions integer CHECK(max_redemptions IS NULL OR max_redemptions>0),
 status varchar(16) NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')), created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,code)
);
CREATE TABLE IF NOT EXISTS billing_refund_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
 payment_id uuid NOT NULL REFERENCES billing_payments(id) ON DELETE RESTRICT, created_by uuid NOT NULL REFERENCES users(id),
 amount_minor bigint NOT NULL CHECK(amount_minor>0), currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),
 reason varchar(500) NOT NULL, status varchar(20) NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','approved','rejected','processing','refunded')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS billing_refund_requests_tenant_status_idx ON billing_refund_requests(tenant_id,status,created_at DESC);
