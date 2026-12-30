-- PostgreSQL integration smoke test for workspace RLS.
-- Run as the database migration owner against a disposable database after 0001 migration.

CREATE ROLE nexora_app_test NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO nexora_app_test;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO nexora_app_test;
GRANT EXECUTE ON FUNCTION nexora_workspace_access(uuid) TO nexora_app_test;

INSERT INTO workspaces (id, slug, name) VALUES
  ('10000000-0000-4000-8000-000000000001', 'rls-workspace-a', 'RLS Workspace A'),
  ('10000000-0000-4000-8000-000000000002', 'rls-workspace-b', 'RLS Workspace B');

INSERT INTO workspace_members (workspace_id, user_id, role) VALUES
  ('10000000-0000-4000-8000-000000000001', 'rls-user-a', 'OWNER'),
  ('10000000-0000-4000-8000-000000000002', 'rls-user-b', 'OWNER');

INSERT INTO entities (id, workspace_id, entity_type, canonical_key, name, symbol) VALUES
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'ASSET', 'asset:alpha', 'Alpha', 'ALP'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'ASSET', 'asset:beta', 'Beta', 'BET');

SET ROLE nexora_app_test;
BEGIN;
SET LOCAL app.user_id = 'rls-user-a';

DO $$
DECLARE
  visible_entities integer;
  visible_workspaces integer;
BEGIN
  SELECT count(*) INTO visible_entities FROM entities;
  SELECT count(*) INTO visible_workspaces FROM workspaces;

  IF visible_entities <> 1 THEN
    RAISE EXCEPTION 'RLS failure: expected 1 visible entity, found %', visible_entities;
  END IF;

  IF visible_workspaces <> 1 THEN
    RAISE EXCEPTION 'RLS failure: expected 1 visible workspace, found %', visible_workspaces;
  END IF;

  BEGIN
    INSERT INTO entities (id, workspace_id, entity_type, canonical_key, name)
    VALUES (
      '20000000-0000-4000-8000-000000000003',
      '10000000-0000-4000-8000-000000000002',
      'ASSET',
      'asset:cross-tenant',
      'Unauthorized'
    );
    RAISE EXCEPTION 'RLS failure: cross-workspace insert unexpectedly succeeded';
  EXCEPTION
    WHEN insufficient_privilege THEN
      NULL;
  END;
END;
$$;

ROLLBACK;
RESET ROLE;

DELETE FROM workspaces
WHERE id IN (
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002'
);
DROP OWNED BY nexora_app_test;
DROP ROLE nexora_app_test;
