# Changelog

## 2.2.0 — Runtime tracking foundation (Unreleased)
- Switched runtime persistence from Neon-specific driver assumptions to Supabase PostgreSQL using node-postgres and the shared transaction pooler.
- Enabled RLS on all runtime tables without adding public Data API policies; documented server-only connection setup and certificate options.
- Added a Next.js App Router application to resolve the Vercel missing-app build failure.
- Added PostgreSQL schema for tracked assets, append-only observations and thesis versions, integration flags, ingestion runs and human identity-review audit.
- Added Binance Spot (T1 venue-specific) and DeFiLlama (T2) read-only market adapters with timestamps and freshness.
- Added private asset registry, manual refresh, observation history, explicit identity review and provider settings.
- Added admin-token protection for private asset operations and basic runtime contract tests.
- Manual ingestion only; no background scheduler, alert delivery, full on-chain connectors or automated thesis analysis is claimed.

## Unreleased
- Added Coin Tracking Intelligence with canonical asset identity, append-only observations, thesis versioning, material-change classifications, scheduler honesty and outcome evaluation.
- Added the Coin Tracking specialist, W9 recurring monitoring workflow, canonical record template, tracking quality gates and regression scenarios.
- Integrated tracking handoffs into the orchestrator, lifecycle, skill entry point and repository documentation.
## 2.0.0 — 2026-12-28
- Established NEXORA identity and platform-independent crypto intelligence scope.
- Added multi-agent orchestration and independent verification.
- Added discovery, on-chain, tokenomics, security, macro and editorial standards.
- Separated opportunity and risk scoring.
- Added evidence freshness, counter-thesis, lifecycle and evaluation rules.
- Enforced read-only defaults and prohibited financial execution.
