-- Runtime reconciliation for Billing & Payment; apply after both 010 migrations.
ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS customer_name text NOT NULL DEFAULT 'Pelanggan';
ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS customer_email text NOT NULL DEFAULT '';
ALTER TABLE billing_invoices ADD COLUMN IF NOT EXISTS paid_at timestamptz;
ALTER TABLE billing_invoices DROP CONSTRAINT IF EXISTS billing_invoices_status_check;
ALTER TABLE billing_invoices ADD CONSTRAINT billing_invoices_status_check CHECK(status IN ('draft','issued','pending','paid','overdue','cancelled','refunded'));
CREATE TABLE IF NOT EXISTS billing_workspace_records(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,created_by uuid REFERENCES users(id) ON DELETE SET NULL,feature_code integer NOT NULL CHECK(feature_code BETWEEN 351 AND 375),resource_name text NOT NULL CHECK(length(resource_name) BETWEEN 1 AND 180),detail text NOT NULL DEFAULT '' CHECK(length(detail)<=2000),status text NOT NULL DEFAULT 'draft',amount_minor bigint CHECK(amount_minor IS NULL OR amount_minor>=0),currency char(3) NOT NULL DEFAULT 'IDR',metadata jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE billing_workspace_records DROP CONSTRAINT IF EXISTS billing_workspace_records_status_check;
ALTER TABLE billing_workspace_records ADD CONSTRAINT billing_workspace_records_status_check CHECK(status IN ('draft','pending','review','active','disabled','archived'));
CREATE INDEX IF NOT EXISTS billing_workspace_tenant_feature_idx ON billing_workspace_records(tenant_id,feature_code,updated_at DESC);
CREATE TABLE IF NOT EXISTS billing_invoice_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,invoice_id uuid NOT NULL REFERENCES billing_invoices(id) ON DELETE CASCADE,description text NOT NULL CHECK(length(description) BETWEEN 1 AND 240),quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 1000000),unit_price_minor bigint NOT NULL CHECK(unit_price_minor>=0),line_total_minor bigint NOT NULL CHECK(line_total_minor>=0),created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS billing_invoice_items_invoice_idx ON billing_invoice_items(tenant_id,invoice_id);
CREATE TABLE IF NOT EXISTS billing_payments(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,invoice_id uuid NOT NULL REFERENCES billing_invoices(id) ON DELETE CASCADE,provider text NOT NULL CHECK(provider IN ('midtrans')),provider_order_id text NOT NULL,provider_transaction_id text,payment_type text,status text NOT NULL CHECK(status IN ('pending','settlement','capture','deny','cancel','expire','failure')),amount_minor bigint NOT NULL CHECK(amount_minor>=0),currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),redirect_url text,provider_payload jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(tenant_id,provider_order_id));
CREATE INDEX IF NOT EXISTS billing_payments_tenant_status_idx ON billing_payments(tenant_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS billing_payments_invoice_idx ON billing_payments(tenant_id,invoice_id,created_at DESC);
CREATE TABLE IF NOT EXISTS billing_ledger_entries(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,invoice_id uuid REFERENCES billing_invoices(id) ON DELETE SET NULL,payment_id uuid REFERENCES billing_payments(id) ON DELETE SET NULL,entry_type text NOT NULL,amount_minor bigint NOT NULL CHECK(amount_minor>=0),currency char(3) NOT NULL DEFAULT 'IDR',source_reference text NOT NULL,metadata jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE billing_ledger_entries ADD COLUMN IF NOT EXISTS payment_id uuid REFERENCES billing_payments(id) ON DELETE SET NULL;
ALTER TABLE billing_ledger_entries ADD COLUMN IF NOT EXISTS direction text NOT NULL DEFAULT 'credit';
ALTER TABLE billing_ledger_entries ALTER COLUMN direction SET DEFAULT 'credit';
ALTER TABLE billing_ledger_entries DROP CONSTRAINT IF EXISTS billing_ledger_entries_entry_type_check;
ALTER TABLE billing_ledger_entries ADD CONSTRAINT billing_ledger_entries_entry_type_check CHECK(entry_type IN ('payment_received','refund_issued','invoice_issued','adjustment','payment_settled','refund_settled'));
CREATE UNIQUE INDEX IF NOT EXISTS billing_ledger_tenant_source_unique ON billing_ledger_entries(tenant_id,source_reference);
CREATE INDEX IF NOT EXISTS billing_ledger_tenant_created_idx ON billing_ledger_entries(tenant_id,created_at DESC);
CREATE TABLE IF NOT EXISTS billing_refunds(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,payment_id uuid NOT NULL REFERENCES billing_payments(id) ON DELETE RESTRICT,created_by uuid NOT NULL REFERENCES users(id),amount_minor bigint NOT NULL CHECK(amount_minor>0),currency char(3) NOT NULL DEFAULT 'IDR' CHECK(currency='IDR'),reason text NOT NULL CHECK(length(reason) BETWEEN 5 AND 500),status text NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','approved','rejected','processing','refunded')),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS billing_refunds_tenant_status_idx ON billing_refunds(tenant_id,status,created_at DESC);

-- Prevent concurrent requests from opening multiple pending payment sessions for one invoice.
CREATE UNIQUE INDEX IF NOT EXISTS billing_payments_one_pending_invoice_idx
 ON billing_payments(tenant_id,invoice_id) WHERE status='pending';
-- Financial ledger rows are append-only; corrections use compensating entries.
CREATE OR REPLACE FUNCTION billing_ledger_entries_reject_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 RAISE EXCEPTION 'billing ledger entries are append-only; create a compensating entry';
END;
$$;
DROP TRIGGER IF EXISTS billing_ledger_entries_no_mutation ON billing_ledger_entries;
CREATE TRIGGER billing_ledger_entries_no_mutation
 BEFORE UPDATE OR DELETE ON billing_ledger_entries
 FOR EACH ROW EXECUTE FUNCTION billing_ledger_entries_reject_mutation();
