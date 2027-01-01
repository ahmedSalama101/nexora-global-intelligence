# NEXORA Web Application

This directory contains the commercial web application layer. The original Markdown skill remains the canonical research-behavior specification; the web application is a separate product surface that must preserve its evidence, scoring, lifecycle, and safety contracts.

## Current implementation slice

- Next.js App Router application shell.
- Responsive dark NEXORA dashboard aligned to `DESIGN.md`.
- Navigation across the ten approved product destinations.
- Dashboard composition: Intelligence Pulse, independent Opportunity/Risk assessment panels, source coverage, market watch, activity feed, discovery queue, and trust controls.
- Interaction foundations: navigation state, search filtering, watchlist save state, notifications/feedback, and research CTA.
- CoinGecko Demo API adapter with server-side credential handling, entity search, and a timestamped market/metadata snapshot endpoint.
- Maintained source registry with 183 distinct source records across 16 intelligence domains, documented in `SOURCE_CATALOG.md` and exposed through `GET /api/sources`. Five market-data adapters are implemented, plus the TradingView display-only chart widget: CoinGecko, Binance Spot, Coinbase Exchange, Kraken, and DeFiLlama.
- Read-only source inventory API at `GET /api/sources`, with domain/access-state/search filters, coverage counts, access requirements, source-family identifiers, commercial-use review flags, and explicit integration notes.
- Evidence ledger entries preserve provider, source URL, provider update time, and retrieval time; provider-reported observations remain explicitly unverified.
- Discover and Research workspaces let a user search, disambiguate an asset, and retrieve a source-attributed snapshot.
- Reduced-motion support and CSS-built dimensional icon objects.
- Signature chart styling and chart geometry.

## Data integrity and preview mode

The deployed application currently exposes **read-only live market and DeFi snapshots**; broader intelligence modules remain preview foundations.

- Live spot observations are available in the Market workspace from Binance Spot, Coinbase Exchange, and Kraken. Values remain venue-specific; USD and USDT are not silently combined.
- Opportunity and Risk are shown as **Not assessed** until their independent inputs and scoring pipeline exist.
- The source catalogue reports implemented adapters separately from runtime health; health is not persisted and remains `NOT_CHECKED` until a persistent monitor exists.
- The Intelligence Pulse is a visual scaffold only; its chart geometry is explicitly marked illustrative and must not be interpreted as historical or live activity.
- The activity feed reports system setup state, not external ecosystem events.
- DeFiLlama protocol and chain TVL snapshots are available through `GET /api/defi?view=protocols&q=aave` and `GET /api/defi?view=chains`. These are aggregator observations, not independent on-chain verification. It does not establish on-chain, security, tokenomics, governance, team, or counter-thesis findings.
- Opportunity and Risk remain null until their independent evidence requirements are met.
- Snapshot requests are currently stateless and are not persisted to a user account.
- The provider API routes do not yet have user authentication or distributed rate limiting. Do not expose this preview build publicly with a paid provider key until those controls are implemented.

Do not remove these safeguards when connecting providers. Every displayed observation must include provenance, event time, retrieval time, freshness, and a clear verification label.

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and add a server-side `COINGECKO_DEMO_API_KEY`. Obtain the key from CoinGecko's API account. Do not use a `NEXT_PUBLIC_` prefix. Without the key, Discover returns an explicit provider-not-configured response.

Open http://localhost:3000.

## Validation

```bash
npm run lint
npm run build
```

GitHub Actions runs the same checks for changes to the application foundation.

## Multi-source intelligence direction

The target product is an evidence-first, multi-source intelligence network, not a single-provider dashboard. The architecture, maintained source registry, canonical evidence model, adapter contract, corroboration rules, freshness policy, conflict handling, and phased rollout are defined in [`INTELLIGENCE_NETWORK.md`](./INTELLIGENCE_NETWORK.md) and [`SOURCE_CATALOG.md`](./SOURCE_CATALOG.md).

Key requirements:

- Every claim must identify the exact source, URL/reference, event/update time, and NEXORA retrieval time.
- Independent sources must be distinguished from aggregators that repeat the same upstream feed.
- Conflicting observations remain visible; they must not be silently averaged or overwritten.
- Verification and confidence are claim-specific. A market-data source cannot verify unrelated security, governance, or tokenomics claims.
- Opportunity and Risk remain independently assessed and withheld when evidence coverage is insufficient.
- The source catalogue is a target plan; integrations must not be described as connected until implemented and tested.

## Source inventory API

`GET /api/sources` returns the curated source inventory and summary. Optional query parameters:

- `domain`: one of the canonical intelligence domains, such as `ONCHAIN`, `DERIVATIVES`, or `SECURITY`.
- `accessState`: filter by access state, such as `PUBLIC_NO_AUTH`, `PUBLIC_KEY_REQUIRED`, `PAID_PLAN_REQUIRED`, or `LICENSE_REVIEW_REQUIRED`.
- `integrationStatus`: filter by `ADAPTER_EXISTS`, `NOT_INTEGRATED`, `PLANNED`, or `DEPRECATED`.
- `healthState`: filter by `NOT_CHECKED`, `HEALTHY`, `DEGRADED`, or `UNAVAILABLE`.
- `q`: search source names, IDs, domains, and data types.

The inventory currently contains 183 distinct source records and is a discovery/governance layer, not a live health monitor. Five market-data adapters are implemented, plus the TradingView display-only chart widget: CoinGecko asset search/detail, Binance Spot, Coinbase Exchange, Kraken market snapshots, and DeFiLlama protocol/chain TVL snapshots. Catalogue entries do not imply that an adapter is connected, that a provider was queried, or that commercial redistribution is permitted. Runtime health probes and a provider-specific licensing review are required before changing access or integration states.

## Next implementation slices

1. Replace the single-provider evidence shape with canonical source, observation, and claim contracts.
2. Add persistence boundaries for research runs, source observations, source health, and provenance.
3. Expand the provider registry beyond the initial exchange-native market adapters and DeFiLlama: official GitHub/governance sources, and explorer/RPC-backed on-chain data.
4. Implement normalization, source-family deduplication, corroboration, conflict detection, and domain-specific freshness.
5. Add authentication, tenant isolation, distributed rate limiting, and provider quotas before public exposure.
6. Build claim-level evidence views, transparent confidence rationale, independent Opportunity/Risk scoring, and counter-thesis.
7. Persist watchlists and reports, then add export and usage metering.

Trading, custody, transaction signing, order placement, and state-changing blockchain interactions are out of scope.


## Independent exchange market API

`GET /api/market/venues?symbol=BTC` requests public 24-hour spot-market statistics independently from Binance Spot (BTC/USDT), Coinbase Exchange (BTC-USD), and Kraken (XBT/USD). The response preserves each venue's source ID, source family, trading pair, quote currency, observation timestamp, provider timestamp when available, and venue-specific error state. Partial success is returned when one or more venues are unavailable; the endpoint returns an error only when all venues fail.

The endpoint uses a short shared-cache window to reduce upstream request pressure. It is public and does not yet have user authentication or distributed per-tenant rate limiting; do not treat it as production-hardened against abuse. Coinbase and Kraken's public ticker/stat endpoints do not expose a reliable event timestamp in the selected response, so NEXORA records retrieval time and leaves provider update time null rather than fabricating one. Binance's ticker close time is preserved as provider update time.

This endpoint is limited to spot-market observations. It does not claim to fetch derivatives, liquidation streams, order-book depth, or trade-by-trade data. USDT and USD are retained as distinct quote currencies and are not silently treated as identical.


## AI orchestration and shared intelligence fabric

NEXORA's system-wide AI architecture and delivery contract are documented in [`AI_ORCHESTRATION.md`](./AI_ORCHESTRATION.md). The intent is to make AI the coordinated analysis layer across the whole platform, not a standalone chat panel.

The target system connects source ingestion, immutable evidence, normalization, entity resolution, a canonical intelligence graph, specialist agents, independent verification, red-team counter-analysis, deterministic adjudication, and shared read models. Discover, Research, Market, Risk Center, Watchlists, Reports, AI Workspace, and Editorial Studio must consume the same versioned intelligence objects and provenance.

AI may extract, correlate, discover relationships, propose hypotheses, detect contradictions, plan research, and explain findings. Deterministic code must govern arithmetic, timestamps, source-family independence, evidence eligibility, and scoring gates. Every material conclusion must link to evidence IDs and preserve counter-evidence, uncertainty, and coverage gaps.

**Implementation status:** this is the approved architecture contract. A production model gateway, persistent intelligence graph, durable multi-agent orchestrator, and autonomous agent runtime are not yet implemented. No live AI analysis or model-provider connection should be claimed until credentials, code, tests, and runtime verification are complete.


## Optional AI synthesis

The research snapshot endpoint now attempts an optional evidence-constrained AI synthesis after retrieving the server-side CoinGecko snapshot. Configure `NEXORA_AI_BASE_URL`, `NEXORA_AI_API_KEY`, and `NEXORA_AI_MODEL` to enable an OpenAI-compatible Chat Completions provider. The API key is server-side only.

The model receives the server-built entity, market snapshot, and evidence records. Every finding and counter-thesis item must cite evidence IDs from that exact request; unknown references and malformed output are rejected. Raw provider observations remain unchanged. This synthesis is not independent corroboration and does not unlock Opportunity/Risk scoring.

Without credentials, the API returns `aiSynthesis.status = NOT_CONFIGURED` and continues returning the provider snapshot. Provider failures, timeouts, invalid model output, and empty evidence are represented explicitly. No AI provider is configured by default.


## PostgreSQL intelligence graph schema

A provider-neutral PostgreSQL persistence baseline is defined in `db/migrations/0001_intelligence_graph.sql`, with setup and tenant-isolation requirements in `db/README.md`. It covers workspaces, entities, observations, claims, evidence links, relationships, research runs, agent tasks, model telemetry, gated assessments, watchlists, alerts, artifacts, and audit events. Workspace-scoped tables enable row-level security.

**Status:** schema only. A database host, connection string, migration runner, authentication provider, and live migration have not been configured or tested. The app does not yet persist research history. The authenticated server must set `app.user_id` transaction-locally; the client must never control this value.


## Deterministic evidence correlation

- Regression checks run through `npm run test:evidence-correlation` and cover exact duplicates, upstream lineage, independent-family corroboration, material conflicts, freshness, and duplicate-ID rejection. GitHub Actions runs this suite before lint and build.

The first executable correlation slice is implemented in `app/lib/intelligence/evidence-correlation.ts` and is now applied to independent exchange last-price observations by `GET /api/market/venues`.

- Preserves all input evidence IDs and source attribution; duplicate detection creates clusters and never deletes records.
- Detects exact normalized duplicates using entity, claim, unit, and value fingerprints.
- Tracks direct and transitive upstream source lineage so republished observations are not counted as independent corroboration when lineage is registered.
- Applies claim-specific freshness windows (24 hours by default) and rejects future-dated observations from the fresh set.
- Detects material numeric disagreement only within the same claim and unit; USD and USDT remain separate.
- Reports `INSUFFICIENT_EVIDENCE`, `SINGLE_FAMILY`, `CORROBORATED`, `DISPUTED`, or `STALE` without generating a confidence, opportunity, or risk score.

The market endpoint currently supplies exchange-native observations with distinct source-family IDs. Its correlation payload is a deterministic comparison of returned venue prices, not a general proof of asset value. Thresholds are policy inputs and must be calibrated per claim type before wider deployment. Upstream lineage must be populated by each adapter; missing lineage can overstate independence. Semantic duplicate detection, claim normalization across different market pairs, persistent graph writes, and cross-domain correlation remain future work.


## DeFiLlama protocol and chain snapshots

`GET /api/defi?view=protocols&q=aave` searches the public protocol list by name, symbol, or category and returns up to 30 protocols sorted by reported TVL. `GET /api/defi?view=chains` returns current chain TVL. The adapter uses the documented free endpoints `https://api.llama.fi/protocols` and `https://api.llama.fi/v2/chains`, validates payload shape and non-negative finite TVL values, records NEXORA retrieval time, and leaves provider update time null because these endpoints do not supply a reliable per-record timestamp. Responses are cached for 60 seconds with a 120-second stale-while-revalidate window. DefiLlama is an aggregator; TVL is not a direct proof of contract balances and cannot be treated as independent corroboration of upstream sources. Commercial reuse/attribution terms must be reviewed before redistributing data.


## Public beta deployment and edge protection

The Vercel project is connected to this GitHub repository. The public production alias is `https://nexora-global-intelligence.vercel.app`. The deployed beta is read-only and currently offers independent spot snapshots from Binance Spot, Coinbase Exchange, and Kraken, plus DeFiLlama protocol/chain TVL snapshots. The CoinGecko search/detail workflow remains unavailable until `COINGECKO_DEMO_API_KEY` is configured server-side.

Vercel Firewall is enabled with the active custom rule `NEXORA API IP Rate Limit`: requests whose path begins with `/api` are limited to 100 requests per source IP per 60-second fixed window; excess requests are denied. This is an edge-level per-IP abuse control, not authentication, per-user quotas, or a substitute for a distributed application rate limiter after user accounts are introduced.

The current Vercel project has no environment variables configured. Optional AI synthesis requires `NEXORA_AI_BASE_URL`, `NEXORA_AI_API_KEY`, and `NEXORA_AI_MODEL`. No database connection or authentication provider is configured. Do not treat the SQL schema baseline as live persistence or tenant authentication. Configure provider credentials through Vercel Project Settings → Environment Variables; never commit or expose secrets in client-side variables.


## TradingView chart display integration

The Market workspace embeds the official TradingView Advanced Chart Widget for the selected Binance USDT pair, with RSI and MACD panels. It is a human-facing visualization only. TradingView does not provide a general API to export widget market data or indicator values, and its widget content must not enter NEXORA's AI, evidence correlation, automated decision, risk scoring, or data redistribution pipelines. The widget keeps TradingView attribution visible. The source registry marks it LICENSE_REVIEW_REQUIRED and RESTRICTED; commercial launch requires a current terms and licensing review.


## Source health endpoint

`GET /api/sources/health` performs read-only runtime probes for the implemented Binance Spot, Coinbase Exchange, Kraken, and DefiLlama adapters. CoinGecko is probed only when its demo API key is configured. TradingView is excluded because it is display-only. Results are ephemeral and do not represent historical uptime or an SLA; source catalogue health fields are not mutated.


## Source runtime selection (market venues)

The first executable source-selection slice is available on `GET /api/market/venues?symbol=BTC&sources=binance-spot,kraken`.

- `app/lib/intelligence/source-runtime.ts` is the allowlist registry for executable market venue adapters.
- The market collector now runs only the selected venue adapters; omitted `sources` preserves the existing three-venue default.
- Empty `sources=` intentionally schedules no venue calls. Unknown, unimplemented, and display-only sources (including TradingView) are rejected with HTTP 400 and an explicit list rather than silently queried.
- `scripts/test-source-runtime.mjs` checks defaults, partial selections, duplicates, empty selections, and rejection of unsupported sources. CI runs this regression suite.

**Scope limitation:** the browser-saved Settings selection is now read by the Market, DeFi, Discover and Research client workspaces and sent as an explicit request-level source allowlist. Each API executes only adapters implemented for that domain. Preferences remain local to the browser; authenticated per-workspace persistence, encrypted-secret retrieval and a durable cross-domain scheduler are not configured. No source is activated merely by appearing in the catalogue.


## DeFi source runtime selection

The DeFi API now accepts an optional `sources` query parameter. Omitted selection keeps the currently implemented DeFi provider enabled (`defillama`); `sources=defillama` explicitly selects it; an empty `sources=` returns an empty result without contacting an upstream provider. Unsupported or not-yet-implemented provider IDs return HTTP 400. This is an execution allowlist, not a claim that every catalogued DeFi provider is integrated. The browser-saved Settings selection is forwarded to the DeFi API; disabling DefiLlama results in an empty response without an upstream request. Workspace-wide persistence remains unconfigured.


## DEX Screener market adapter

The market venue endpoint now includes a read-only DEX Screener adapter in its executable source allowlist. It searches the official public pair-search endpoint, requires an exact base-token ticker match and a positive USD price, and selects the highest-liquidity matching pair. The observation retains the pair URL, DEX Screener source family, retrieval timestamp, USD-denominated price and 24-hour USD volume. High/low and base-volume fields remain null because this endpoint does not provide equivalent comparable values in the selected response.

DEX Screener is an on-chain market aggregator, not an independent exchange venue. Its observation must not be counted as independent corroboration of another aggregator or upstream venue without lineage analysis. Public endpoint availability, rate limits and commercial reuse terms must be rechecked before commercial launch. An empty market source selection still performs no upstream requests.


## Saved settings enforcement in supported workspaces

The Settings workspace stores selected source IDs in browser localStorage. Market requests forward only enabled exchange/DEX market adapter IDs; DeFi requests forward DefiLlama only when selected; Discover search and Research snapshots forward CoinGecko only when selected. The APIs validate each selection against their own executable allowlists and do not query an upstream provider for an empty selection. This is request-level enforcement from the current browser, not authenticated per-user settings, server-side secret storage, or a durable central scheduler. Other catalogued sources remain metadata-only until an adapter is implemented and tested.


## Additional exchange market adapters

The market runtime now includes read-only public Spot ticker adapters for OKX, Bybit and Bitstamp, alongside Binance Spot, Coinbase Exchange, Kraken and DEX Screener. OKX and Bybit are queried using their documented public market ticker endpoints; Bitstamp uses its public pair ticker endpoint. Requests are limited to the requested base asset and the adapter's explicitly selected quote pair (USDT for OKX/Bybit, USD for Bitstamp). Each parser validates the provider response and exact pair before producing an observation. Provider timestamps are retained when supplied; missing fields remain null rather than being inferred.

The three exchange adapters are available in the Settings defaults, Market request allowlist and ephemeral source-health probes. Market source spreads compare only exchange-native observations with matching quote currencies; DEX Screener remains separately labeled as an aggregator. Public API access is not a grant of unrestricted commercial redistribution rights; review each provider's current terms and regional availability before launch.


## KuCoin and Gate.io Spot adapters

Two additional public exchange adapters are available for Spot market observations. KuCoin uses its public all-tickers snapshot and selects the exact BASE-USDT pair; Gate.io uses its public /spot/tickers endpoint with an exact BASE_USDT filter. Both retain source-family provenance and map 24-hour base/quote volume, high/low and percentage change only where the provider supplies those fields. KuCoin's changeRate is converted from a fraction to percent; Gate.io's change_percentage is already percent. The adapters never infer missing quote volume or provider timestamps.

Both sources are selectable in Settings and the Market request runtime, and are covered by live read-only health probes plus deterministic parser tests. KuCoin's all-tickers endpoint returns a provider snapshot and has its own published rate-limit weight; requests should be cached and rate-limited before increasing polling frequency. Review current provider API terms and regional availability before commercial use.


## Derivatives Intelligence (read-only public snapshots)

The Market workspace includes a separate Derivatives Intelligence panel and API at `GET /api/market/derivatives?symbol=BTC`. It uses isolated source IDs and an allowlist distinct from Spot: `binance-derivatives`, `bybit-derivatives`, and `okx-derivatives`. The adapters request public USD-M/linear perpetual or SWAP data for funding rate, open interest, mark price, index price, and next funding time. Each response retains the venue, source family, exact instrument, contract type, provider timestamp when supplied, and application observation time.

Open-interest values retain provider-specific raw units. Binance/Bybit linear quantities are labeled as base-asset units; OKX values are labeled as contracts and its provider-reported USD notional is retained separately. USD notional is never synthesized from an OKX contract count. Funding intervals are provider-specific; only Binance's documented 8-hour schedule is labeled as such, while Bybit and OKX remain provider-defined. USD-M perpetuals and OKX swaps are not treated as identical contracts.

The REST snapshot does not itself provide liquidation events. A separate public WebSocket worker is now implemented for Binance, Bybit and OKX, with PostgreSQL persistence and collector heartbeats; it must be deployed as a persistent process before events appear in the Market UI. The worker is read-only and does not access accounts, place orders or manage positions. Coverage is partial by provider design and no total-market liquidation count is inferred.

The three derivative endpoints are included in ephemeral source-health probes. These probes validate only sampled endpoint reachability and payload shape; they are not historical uptime or SLA. Parser and source-selection regression tests run in CI. Provider terms, geographic restrictions, rate limits and commercial redistribution rights must be reviewed before commercial launch.

 
## Public liquidation ingestion

A separate, long-running Node.js 22 worker is provided at `services/liquidations/worker.mjs`. It consumes public, unauthenticated market streams from Binance USD-M Futures, Bybit linear perpetuals, and OKX SWAP, normalizes events, persists them in PostgreSQL, deduplicates deterministic event fingerprints, and reports per-collector connection/message heartbeats.

Before running it:
1. Configure `DATABASE_URL` and optionally `DATABASE_SSL=true`.
2. Apply `db/migrations/0003_market_liquidation_events.sql` after migrations 0001 and 0002.
3. Configure `LIQUIDATION_SYMBOLS` for Bybit linear symbols (default BTCUSDT,ETHUSDT).
4. Run `npm run liquidations:worker` in a persistent worker/container process. Do not run this process inside a Vercel request handler or serverless function.

The Market derivatives API reads the latest 24 hours of persisted events and collector health. Empty storage is explicitly distinguished from zero liquidations. The event tape retains source, instrument, side, provider size unit, event time and raw payload. USD notional is populated only for Binance USD-M base-asset quantities; Bybit provider size and OKX contract counts are not converted into USD without a verified contract multiplier.

Coverage limitations are material: Binance's all-market force-order stream emits only the largest liquidation order per symbol in each 1,000ms interval; Bybit's public all-liquidation topic is subscribed per configured linear symbol and pushes at up to 500ms; OKX's liquidation-orders channel says its data does not represent all liquidations and may arrive out of chronological order. This feed is therefore an observed sample, not a complete market-wide liquidation total. The worker uses reconnect backoff and provider-specific heartbeats, but it does not yet implement historical backfill or a guaranteed event replay after disconnects.


Each stored liquidation event includes a `price_type`: Binance USD-M uses the provider's average execution price field; Bybit and OKX expose bankruptcy-price fields. The UI labels these as reference prices rather than presenting them as the same economic measure. Liquidated position side is normalized separately from the exchange order side.


Container deployment option:

```bash
docker build -f services/liquidations/Dockerfile -t nexora-liquidations .
docker run --restart unless-stopped --env-file .env.local nexora-liquidations
```

The worker container needs the same trusted PostgreSQL connection string as the API. Do not deploy it as a serverless function; it is a persistent process. The Dockerfile is a packaging option only and has not been deployed or started against a production database.


Evidence-link boundary: these five-minute temporal links are returned as context metadata only. They are not yet persisted as canonical `source_observations` / `claim_evidence` graph edges and do not increase corroboration counts. Full graph integration remains a separate next step after the authenticated workspace persistence layer is configured.


## Binance Square publishing integration

The Settings workspace includes a server-mediated Binance Square publishing path for text posts and text-only articles.

Required server environment variables:
- `BINANCE_SQUARE_OPENAPI_KEY`: Binance Square OpenAPI credential. Never expose it to browser code or prefix it with `NEXT_PUBLIC_`.
- `NEXORA_PUBLISHING_TOKEN`: a separate high-entropy access token required by the publish endpoint. Enter it in the Settings panel; it is held only in page memory and sent in an Authorization bearer header.

The route `GET /api/publishing/binance-square` reports configuration booleans only. `POST` requires a valid bearer token and `confirmed: true`, validates the text/title, and submits to Binance Square's official OpenAPI content endpoint. The user must explicitly review and confirm every submission. The endpoint does not accept a Binance API key from the browser.

Current scope and safety:
- Supported: text-only short posts and text-only long-form articles.
- Not yet supported: media upload, article cover images, video, scheduled publishing, durable publishing queue/history, multi-user OAuth/session authorization, and persistent idempotency storage.
- An HTTP 504 or client timeout can mean the provider received the submission without returning a result. The API reports an ambiguous state and must not be retried until the user checks their Square profile; this avoids automatic duplicate submissions.
- The access token is a shared beta gate, not a substitute for production user authentication, workspace membership, or per-user credential vaulting. Do not enable this endpoint for an unrestricted public audience.
- Vercel environment variables must be configured for the Preview environment and the deployment redeployed before the endpoint reports ready.

This integration is separate from the NEXORA research skill. Research and editorial generation do not publish automatically; the explicit user confirmation in the Settings panel is required.
