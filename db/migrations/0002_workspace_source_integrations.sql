-- Per-workspace source configuration and encrypted provider credentials.
-- Apply only after 0001_intelligence_graph.sql.
-- Secret payloads are AES-256-GCM ciphertext produced by trusted server code.
-- The encryption key must live outside PostgreSQL (NEXORA_CREDENTIAL_ENCRYPTION_KEY).
-- Never expose this key or a database service-role credential to browser clients.

CREATE TABLE workspace_source_settings (
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  source_id text NOT NULL CHECK (source_id ~ '^[a-z0-9][a-z0-9-]{0,99}$'),
  enabled boolean NOT NULL DEFAULT false,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, source_id)
);

CREATE TABLE workspace_source_secrets (
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  source_id text NOT NULL CHECK (source_id ~ '^[a-z0-9][a-z0-9-]{0,99}$'),
  secret_name text NOT NULL CHECK (secret_name ~ '^[A-Z][A-Z0-9_]{0,99}$'),
  ciphertext bytea NOT NULL CHECK (octet_length(ciphertext) >= 16),
  nonce bytea NOT NULL CHECK (octet_length(nonce) = 12),
  key_version smallint NOT NULL CHECK (key_version > 0),
  created_by text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, source_id, secret_name)
);

CREATE INDEX workspace_source_settings_enabled_idx
  ON workspace_source_settings (workspace_id, enabled, source_id);

CREATE OR REPLACE FUNCTION nexora_workspace_admin_access(target_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM workspace_members member
    WHERE member.workspace_id = target_workspace_id
      AND member.user_id = NULLIF(current_setting('app.user_id', true), '')
      AND member.role IN ('OWNER', 'ADMIN')
  );
$$;

ALTER TABLE workspace_source_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_source_secrets ENABLE ROW LEVEL SECURITY;

CREATE POLICY workspace_source_settings_read ON workspace_source_settings
  FOR SELECT USING (nexora_workspace_access(workspace_id));
CREATE POLICY workspace_source_settings_insert ON workspace_source_settings
  FOR INSERT WITH CHECK (
    nexora_workspace_admin_access(workspace_id)
    AND updated_by = NULLIF(current_setting('app.user_id', true), '')
  );
CREATE POLICY workspace_source_settings_update ON workspace_source_settings
  FOR UPDATE
  USING (nexora_workspace_admin_access(workspace_id))
  WITH CHECK (
    nexora_workspace_admin_access(workspace_id)
    AND updated_by = NULLIF(current_setting('app.user_id', true), '')
  );
CREATE POLICY workspace_source_settings_delete ON workspace_source_settings
  FOR DELETE USING (nexora_workspace_admin_access(workspace_id));

-- Credentials are never readable by ordinary workspace members. Trusted server
-- handlers must authenticate the user, set app.user_id transaction-locally,
-- and access this table only through a server-side data layer.
CREATE POLICY workspace_source_secrets_admin_only ON workspace_source_secrets
  FOR ALL
  USING (nexora_workspace_admin_access(workspace_id))
  WITH CHECK (
    nexora_workspace_admin_access(workspace_id)
    AND created_by = NULLIF(current_setting('app.user_id', true), '')
  );

COMMENT ON TABLE workspace_source_settings IS
  'Per-workspace source enable/disable preferences. Source IDs are validated against the application catalogue before writes.';
COMMENT ON TABLE workspace_source_secrets IS
  'AES-256-GCM encrypted provider credentials. Ciphertext only; encryption keys remain outside the database. Never expose through public API responses.';
COMMENT ON FUNCTION nexora_workspace_admin_access(uuid) IS
  'RLS helper restricting source configuration and secret management to OWNER/ADMIN members; app.user_id must be set by trusted server code.';
