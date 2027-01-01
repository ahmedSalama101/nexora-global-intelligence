# NEXORA Runtime Architecture — Phase 2

## Scope
This phase adds persistent storage and source ingestion without changing the authority of the original NEXORA orchestrator, evidence standard or editorial gates.

## Components
- Next.js App Router control plane and API.
- PostgreSQL (Neon-compatible): durable asset identity, append-only observations, thesis versions, integration flags, ingestion runs and identity-review audit.
- Provider adapters: Binance Spot venue-native data (T1 for its own venue) and DeFiLlama token-price reference (T2).
- Admin boundary: all asset reads/writes and state changes require NEXORA_ADMIN_TOKEN. Provider credentials are not accepted in the browser.

## Data invariants
1. Ticker is not an identity key. An asset requires a contract or canonical native-asset ID and an identity source URL.
2. New records start UNVERIFIED. A source URL alone is not independent verification.
3. Identity promotion requires explicit human review and an append-only review record; this is not an automated verification claim.
4. Observations and thesis versions are append-only; corrections are new records.
5. Every observation stores provider, source URL, source tier, observed time, retrieval time, freshness, label and raw source payload.
6. Provider failure does not update or delete the last successful observation.
7. Binance instrument mapping is explicit and distinct from token ticker.
8. DeFiLlama token lookup requires chain plus EVM contract address.
9. Missing fields remain absent/Unknown; no missing value is cast to zero.
10. Refresh is manual in this phase. No continuous-monitoring or alert claim is permitted.

## Security
- No exchange account credentials, trading permissions, wallet keys or signing operations.
- All private asset endpoints and write endpoints require an admin bearer token.
- Database and optional provider credentials are server-side environment variables only.
- Do not log Authorization headers or raw secrets.
- Respect provider terms and rate limits; failed reads do not replace prior observations.

## Known gaps
- No multi-user authentication or role system; one deployment admin token protects private operations.
- No encrypted per-user API-key vault; optional secrets must remain server-side environment variables.
- No automated scheduler, event subscriptions, alerts, notification delivery or retries.
- No full on-chain RPC/indexer connectors, derivatives adapters, discovery source registry or automated thesis/counter-thesis analysis.
- No database provisioned by this code change. Operators must create the database and apply the migration.