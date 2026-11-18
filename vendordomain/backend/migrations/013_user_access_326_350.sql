-- User & Access Management 326–350: tenant-scoped identity operations.
-- Apply after 002_account_identity.sql and 003_hosting_workspace.sql.
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;

CREATE TABLE IF NOT EXISTS tenant_user_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  description text NOT NULL DEFAULT '' CHECK (length(description) <= 500),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, name),
  UNIQUE (id, tenant_id)
);
CREATE INDEX IF NOT EXISTS tenant_user_groups_tenant_idx ON tenant_user_groups(tenant_id, created_at DESC);

CREATE TABLE IF NOT EXISTS tenant_user_group_members (
  tenant_id uuid NOT NULL,
  group_id uuid NOT NULL,
  user_id uuid NOT NULL,
  added_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, group_id, user_id),
  FOREIGN KEY (group_id, tenant_id) REFERENCES tenant_user_groups(id, tenant_id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id, user_id) REFERENCES tenant_memberships(tenant_id, user_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS tenant_user_group_members_user_idx ON tenant_user_group_members(tenant_id, user_id);

CREATE TABLE IF NOT EXISTS tenant_role_permissions (
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin','operator','viewer')),
  permissions jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(permissions) = 'object'),
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, role)
);

CREATE TABLE IF NOT EXISTS auth_login_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE SET NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  email text NOT NULL DEFAULT '',
  success boolean NOT NULL,
  failure_reason text NOT NULL DEFAULT '',
  ip_address text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_login_events_tenant_created_idx ON auth_login_events(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS auth_login_events_user_created_idx ON auth_login_events(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_mfa_settings (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'disabled' CHECK (status IN ('disabled','pending','enabled')),
  method text NOT NULL DEFAULT 'totp' CHECK (method IN ('totp')),
  secret_ciphertext text,
  recovery_code_hashes jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(recovery_code_hashes) = 'array'),
  enabled_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS account_verification_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS account_verification_tokens_user_idx ON account_verification_tokens(user_id, expires_at DESC);

CREATE TABLE IF NOT EXISTS account_recovery_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS account_recovery_tokens_user_idx ON account_recovery_tokens(user_id, expires_at DESC);

-- Existing account states are preserved. Verification/recovery delivery and MFA
-- activation require a configured mail provider and encrypted TOTP secret adapter.
