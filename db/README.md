# NEXORA PostgreSQL intelligence graph

This directory contains the provider-neutral PostgreSQL persistence baseline for the NEXORA evidence graph.

## Migration

Apply `migrations/0001_intelligence_graph.sql` to a PostgreSQL database using a controlled migration identity. The migration creates:

- workspaces and workspace membership;
- canonical entities and aliases;
- source observations with immutable provenance metadata;
- claims and support/contradiction/qualification links;
- provisional entity relationships and their evidence;
- research runs, agent tasks, task dependencies, and task evidence;
- model execution telemetry;
- gated assessments, watchlists, alerts, artifacts, and audit events;
- indexes for entity timelines, source families, evidence, and operational queues.

The schema uses application-generated UUIDs and does not require a database extension.

## Tenant isolation contract

Row-level security is enabled on all workspace-scoped tables. Before querying within a user request, trusted server code must:

1. Authenticate the user independently of request body fields.
2. Start a database transaction.
3. Set the authenticated principal transaction-locally, e.g. `SET LOCAL app.user_id = '<verified-subject-id>'`.
4. Execute all tenant queries in that same transaction.
5. Commit or roll back before returning the connection to the pool.

Never accept `app.user_id` from a browser request, never expose database credentials to clients, and never disable RLS in application runtime. Workspace creation and first-owner membership bootstrap require a trusted provisioning path because no membership exists yet.

The RLS helper is `nexora_workspace_access(uuid)`. It checks membership in the database and is SECURITY DEFINER so the membership lookup can be performed without recursive RLS evaluation. Keep its owner privileged, its search path fixed, and do not grant untrusted roles the ability to replace the function.

## Data and evidence rules

- Source observations preserve source identity, source family, source URL, event/provider/retrieval timestamps, content hash, licensing class, and verification state.
- Store large raw payloads externally when appropriate and persist a controlled `payload_ref`; obey source licensing, retention, and deletion requirements.
- Claims must link to observations through `claim_evidence`; model text alone cannot verify a claim.
- Entity relationship proposals remain provisional until accepted by review policy.
- Opportunity/Risk scores are constrained so a score cannot exist unless the deterministic evidence gate passed.
- Research runs, agent tasks, model versions, and audit events are persisted separately for reproducibility.

## Current status and limitations

This is a schema baseline, not an active database connection. No database vendor, connection string, migration runner, authentication provider, or production database has been configured. The migration has been reviewed structurally but has not yet been applied to a live PostgreSQL instance or tested against a real authenticated application session. Do not claim persistent research history or production tenant isolation is live until those steps and integration tests are complete.

## Automated schema checks

The GitHub Actions workflow starts a disposable PostgreSQL 16 service, applies the migration with `ON_ERROR_STOP=1`, and runs `db/tests/0001_rls_smoke.sql`. The smoke test verifies that a workspace member can only read its own workspace and that a cross-workspace insert is rejected by row-level security. This validates schema syntax and a basic isolation path; it is not a substitute for full application-level authorization, concurrency, backup, restore, or production migration testing.
