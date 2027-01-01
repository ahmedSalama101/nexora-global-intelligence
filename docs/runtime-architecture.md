# NEXORA Runtime Architecture — Supabase PostgreSQL

## Scope
This runtime adds persistent storage and read-only source ingestion without changing the authority of the original NEXORA orchestrator, evidence standard or editorial gates.

## Components
- Next.js App Router control plane and API.
- Supabase-hosted PostgreSQL for canonical asset identity, append-only observations, thesis versions, integration flags, ingestion runs and identity-review audit.
- Node-postgres (pg) driver using the Supabase shared transaction pooler for Vercel serverless functions.
- Provider adapters: Binance Spot venue-native data (T1 for its own venue) and DeFiLlama token-price reference (T2).
- Admin boundary: all asset reads/writes and state changes require NEXORA_ADMIN_TOKEN. Database URLs and provider credentials remain server-side.

## Supabase connection
1. Create a Supabase project and open Connect in its dashboard.
2. Select Transaction pooler. Use the supplied connection URI (normally port 6543) for Vercel/serverless execution; do not construct the hostname or username manually.
3. In Supabase SQL Editor, execute db/migrations/0001_initial.sql from this repository.
4. In Vercel Project Settings → Environment Variables, set SUPABASE_DB_URL to the transaction-pooler URI and NEXORA_ADMIN_TOKEN to a long random secret. Do not paste either value into chat, GitHub files, client-side code or logs.
5. Redeploy the Preview/Production environment after setting variables. Verify /api/health returns status OK, database CONNECTED and storage READY. If the database connects but the migration is missing, it returns storage SCHEMA_NOT_APPLIED instead of falsely reporting readiness.
6. If you configure certificate verification, set SUPABASE_DB_SSL_CA to the Supabase database root CA PEM from Database Settings. Without this optional CA, TLS encryption is required but the server certificate is not independently verified by the driver.

The application uses one client-side pool connection per warm serverless instance and parameterized SQL. It does not use the Supabase anon or service-role key. The shared transaction pooler is intended for serverless workloads; the driver does not assign named prepared statements. The app's direct server-side PostgreSQL role is expected to bypass RLS; RLS is enabled on all runtime tables with no browser-facing policies, so the Supabase Data API cannot read or mutate these records.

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
- Database URLs and optional CA material are server-side environment variables only; never use NEXT_PUBLIC_*.
- RLS is enabled for runtime tables and no public or authenticated policies are created.
- Do not log Authorization headers, connection strings or raw secrets.
- Respect provider terms and rate limits; failed reads do not replace prior observations.

## Known gaps
- No multi-user authentication or role system; one deployment admin token protects private operations.
- No encrypted per-user API-key vault; optional secrets must remain server-side environment variables.
- No automated scheduler, event subscriptions, alerts, notification delivery or retries.
- No full on-chain RPC/indexer connectors, derivatives adapters, discovery source registry or automated thesis/counter-thesis analysis.
- No Supabase project is provisioned by this code change. The operator must create a project, apply the migration and configure Vercel environment variables.


## Binance Square publishing boundary

The integration settings page includes a human-triggered publishing panel. The API route `POST /api/publishing/binance-square` reuses the existing `NEXORA_ADMIN_TOKEN` authorization boundary and requires `confirmed: true`; it does not accept Binance credentials from the browser. The Binance Square OpenAPI key is read only from the server environment variable `BINANCE_SQUARE_OPENAPI_KEY`.

The first implementation supports text-only short posts and text-only articles. It does not yet support image/video upload, cover images, scheduling, durable publish history or a multi-user credential vault. Publishing is never triggered by research generation or a scheduled job. The operator must review the exact content and explicitly confirm submission.

If Binance returns HTTP 504 or the request times out, the route reports an ambiguous submission state and does not retry. The operator must check the Square profile before attempting another submission to avoid duplicates. The route status endpoint reports only whether required server configuration exists; it never returns secret values.

Set `BINANCE_SQUARE_OPENAPI_KEY` in Vercel Environment Variables for the intended deployment environment, then redeploy. Create the key in Binance Square Creator Center. Use a key dedicated to Square publishing and do not grant trading permissions.
