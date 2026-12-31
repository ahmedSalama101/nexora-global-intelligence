-- RLS smoke tests for per-workspace source settings and encrypted credentials.
-- Run after 0001_intelligence_graph.sql and 0002_workspace_source_integrations.sql.

CREATE ROLE nexora_integrations_test NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO nexora_integrations_test;
GRANT SELECT, INSERT, UPDATE, DELETE ON workspace_source_settings, workspace_source_secrets TO nexora_integrations_test;
GRANT EXECUTE ON FUNCTION nexora_workspace_access(uuid) TO nexora_integrations_test;
GRANT EXECUTE ON FUNCTION nexora_workspace_admin_access(uuid) TO nexora_integrations_test;

INSERT INTO workspaces (id, slug, name) VALUES
  ('30000000-0000-4000-8000-000000000001', 'integrations-workspace-a', 'Integrations Workspace A');
INSERT INTO workspace_members (workspace_id, user_id, role) VALUES
  ('30000000-0000-4000-8000-000000000001', 'integrations-owner', 'OWNER'),
  ('30000000-0000-4000-8000-000000000001', 'integrations-viewer', 'VIEWER');

SET ROLE nexora_integrations_test;
BEGIN;
SET LOCAL app.user_id = 'integrations-owner';

INSERT INTO workspace_source_settings (workspace_id, source_id, enabled, updated_by)
VALUES ('30000000-0000-4000-8000-000000000001', 'coingecko', true, 'integrations-owner');
INSERT INTO workspace_source_secrets
  (workspace_id, source_id, secret_name, ciphertext, nonce, key_version, created_by)
VALUES
  ('30000000-0000-4000-8000-000000000001', 'coingecko', 'COINGECKO_API_KEY',
   decode('00112233445566778899aabbccddeeff00112233', 'hex'),
   decode('00112233445566778899aabb', 'hex'), 1, 'integrations-owner');

COMMIT;

BEGIN;
SET LOCAL app.user_id = 'integrations-viewer';
DO $$
DECLARE
  visible_settings integer;
  visible_secrets integer;
BEGIN
  SELECT count(*) INTO visible_settings FROM workspace_source_settings;
  SELECT count(*) INTO visible_secrets FROM workspace_source_secrets;
  IF visible_settings <> 1 THEN
    RAISE EXCEPTION 'Expected workspace member to read source settings; found %', visible_settings;
  END IF;
  IF visible_secrets <> 0 THEN
    RAISE EXCEPTION 'Non-admin member unexpectedly read encrypted credentials';
  END IF;
  BEGIN
    INSERT INTO workspace_source_settings (workspace_id, source_id, enabled, updated_by)
    VALUES ('30000000-0000-4000-8000-000000000001', 'binance-spot', true, 'integrations-viewer');
    RAISE EXCEPTION 'Non-admin source settings write unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END;
$$;
ROLLBACK;

RESET ROLE;
DELETE FROM workspaces WHERE id = '30000000-0000-4000-8000-000000000001';
DROP OWNED BY nexora_integrations_test;
DROP ROLE nexora_integrations_test;
