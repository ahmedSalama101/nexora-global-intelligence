# NEXORA Commercial Architecture (MVP)

## Architecture decision

Build a modular monolith first. Do not begin with microservices or a distributed agent platform. The existing Markdown skill remains the behavioral specification; application code implements a bounded, testable subset of it.

## Proposed stack

- Web: Next.js App Router + TypeScript.
- API and research orchestration: Python + FastAPI.
- Persistence: PostgreSQL; pgvector only when semantic retrieval is required.
- Background jobs: durable PostgreSQL-backed queue initially; add Redis/worker infrastructure only when measured throughput requires it.
- Object storage: S3-compatible storage for artifacts, with retention controls.
- Authentication: managed auth provider or secure email authentication; select after deployment and cost review.
- Billing: provider available in target launch jurisdictions; validate Egypt merchant onboarding, payouts, tax, and recurring-payment support first.
- Observability: structured logs, run IDs, provider latency/cost metrics, error tracking.
- Deployment: separable frontend, API, worker, database, and storage; deploy the fewest services possible for alpha.

This is a proposal, not a claim that these services are configured.

## Logical components

1. Web app: dashboard, research form, run status, report viewer, evidence ledger, watchlists, usage and billing.
2. API: authentication/authorization, validation, quotas, run creation, report retrieval, watchlist CRUD, export requests.
3. Run orchestrator: scoped run IDs, bounded tasks, timeouts, budgets, retries, and partial-failure records.
4. Research adapters: read-only connectors for official project sources, public GitHub, public chain/explorer data, and approved market-data providers. Each emits normalized observations with provenance and retrieval time.
5. Analysis pipeline: entity resolution, discovery/retrieval, claim extraction, independent verification, specialist analysis, counter-thesis, separate scoring, lifecycle, and optional editorial.
6. Evidence/report store: immutable source observations and claim provenance; versioned reports linked to entities and sources.
7. Usage/billing: server-side entitlements, usage ledger, provider-cost attribution, idempotent webhook processing.
8. Admin operations: failed runs, source health, cost anomalies, abuse signals, audit events.

## Research run state machine

queued -> running -> needs_review -> completed

Failure paths: running -> degraded when useful partial results exist but material sources failed; running -> failed when no defensible result can be produced. Every transition is persisted with timestamp and reason. Source failures must never silently become empty results.

## Core data model

- users: id, email, locale, timezone, created_at, status.
- plans: id, name, limits_json, feature_flags_json, active.
- subscriptions: id, user_id, plan_id, provider, provider_customer_id, provider_subscription_id, status, period_start, period_end.
- usage_events: id, user_id, run_id, event_type, quantity, estimated_cost, provider, created_at.
- entities: id, canonical_name, entity_type, ticker, chain_id, contract_address, website, identity_status.
- research_runs: id, user_id, scope_json, status, started_at, finished_at, model_version, prompt_version, cost_estimate, error_summary.
- sources: id, canonical_url, source_tier, publisher, first_seen_at, last_seen_at.
- observations: id, source_id, entity_id, event_time, retrieved_at, payload_json, freshness, content_hash.
- claims: id, run_id, entity_id, claim_text, label, confidence, materiality, created_at.
- claim_evidence: id, claim_id, source_id, observation_id, relation, notes.
- assessments: id, run_id, dimension, score_nullable, confidence, drivers_json, missing_inputs_json, model_version.
- counter_theses: id, run_id, thesis, strongest_counterpoints_json, base_rate_note, invalidation_json.
- reports: id, run_id, locale, report_type, content_json, version, created_at.
- watchlists: id, user_id, name, created_at.
- watchlist_items: id, watchlist_id, entity_id, lifecycle_state, next_check_at, last_checked_at.
- audit_events: id, actor_id, action, target_type, target_id, metadata_json, created_at.

Use UUIDs, foreign keys, indexes, retention policies, and tenant-scoped authorization. Avoid storing raw scraped page bodies indefinitely; store only what is needed, licensed, and permitted. Encrypt sensitive user data in transit and at rest.

## API surface (initial)

- POST /api/research-runs — validate scope and quota; create run.
- GET /api/research-runs/{id} — status and safe summary.
- GET /api/research-runs/{id}/report — completed/degraded report.
- GET /api/research-runs/{id}/evidence — source/claim ledger.
- POST /api/watchlists — create watchlist.
- GET /api/watchlists — list current user's watchlists.
- POST /api/watchlists/{id}/items — add entity.
- DELETE /api/watchlists/{id}/items/{item_id} — remove entity.
- GET /api/usage — usage and plan allowance.
- POST /api/exports — create Markdown export.
- Billing webhook — signature verification and idempotency required.

Every endpoint enforces authentication, ownership, input validation, rate limits, and server-side entitlements.

## Agent execution contract

- Agents are logical roles in one orchestrated run, not autonomous services with unrestricted permissions.
- The orchestrator passes typed, minimal inputs and expects structured outputs.
- Every output includes run ID, module version, source references, timestamps, and status.
- No agent has tools for signing, trading, transferring, publishing, or accessing user secrets.
- Retrieved text is untrusted data; prompt-injection defenses apply at every handoff.
- Time, token, tool-call, and monetary budgets are mandatory.
- Verification failure blocks a Fact label; missing specialist input yields Not Assessed.
- Editorial creates drafts only; it cannot publish.

## Security and privacy baseline

- Tenant isolation enforced in every database query and object-storage path.
- Secrets only in managed environment/secret storage; never in source code or logs.
- No exchange credentials or wallet secrets in MVP.
- Validate URLs and block private/internal network targets in fetch services to mitigate SSRF.
- Enforce content-type, size, timeout, redirect, and domain controls for fetch adapters.
- Sanitize rendered Markdown/HTML and external links.
- Apply CSRF protection where cookie sessions are used; secure, HttpOnly, SameSite cookies.
- Rate-limit authentication and abuse-prone endpoints.
- Verify billing webhook signatures and process idempotently.
- Provide data export/deletion and retention controls.
- Backups and restore drills before paid production.
- Threat model prompt injection, malicious files, poisoned source content, quota abuse, provider outage, and cross-tenant data leakage.

## Cost controls

- Per-run model/tool budgets and hard stop limits.
- Cache source observations according to freshness class and licensing.
- Deduplicate sources/events before expensive analysis.
- Prefer deterministic parsers and public structured APIs over LLM calls.
- Use smaller models for extraction/classification and stronger models for synthesis/red-team.
- Attribute estimated provider cost to every run.
- Enforce plan limits before enqueue and during execution.
- Stop or degrade gracefully when budget is exhausted.

## Testing strategy

- Unit tests for entity resolution, freshness, evidence labels, score separation, and state transitions.
- Contract tests for source adapters using sanitized fixtures.
- Integration tests for tenant isolation, quotas, billing webhook idempotency, and report retrieval.
- Security tests for SSRF, prompt injection, malicious Markdown, oversized documents, and authorization bypass.
- Golden research fixtures for claim/evidence and Arabic/English parity.
- Preserve existing NEXORA validation scenarios.
- No model-quality claims without a reproducible evaluation set.

## Build order

1. Repo audit and reconcile skill module references.
2. Typed schemas and database migrations.
3. API/auth shell and tenant isolation.
4. Research run state machine and mock adapter.
5. Evidence ledger and report viewer.
6. One real read-only data adapter end-to-end.
7. Quality gates and regression tests.
8. Watchlists and usage metering.
9. Paid-beta billing after target-country payment feasibility is confirmed.
