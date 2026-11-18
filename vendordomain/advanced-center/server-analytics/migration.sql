-- VendorDomain Analytics 409
CREATE TABLE IF NOT EXISTS vendordomain_analytics_409_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, actor_id uuid, event_key text NOT NULL, event_value numeric, dimensions jsonb NOT NULL DEFAULT '{}'::jsonb, occurred_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_vd_analytics_409_tenant_time ON vendordomain_analytics_409_events (tenant_id, occurred_at DESC);
