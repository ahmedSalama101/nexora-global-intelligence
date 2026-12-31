# NEXORA Intelligence Network
## Multi-Source Research Architecture

**Product principle:** NEXORA is an evidence-first intelligence network, not a market dashboard. Every material claim must be traceable to the exact source that supplied it, with timestamps, collection method, verification state, and known limitations.

This document defines the target architecture. It does not claim that the integrations listed below are already connected.

## 1. Non-negotiable intelligence rules

1. **Claim-level provenance:** source attribution belongs to each individual claim/observation, not merely to the report or asset.
2. **No source laundering:** an aggregator repeating another provider's data is not an independent confirmation. Track upstream origin and source-family dependencies.
3. **Separate observation from interpretation:** raw provider facts, normalized facts, analyst interpretations, and model-generated hypotheses are distinct record types.
4. **Time is part of the fact:** store event/effective time, provider publication/update time, NEXORA retrieval time, and processing time separately when available.
5. **Conflicts are first-class:** preserve conflicting observations side by side. Never silently average or overwrite them.
6. **Unknown is a valid result:** missing, stale, inaccessible, or contradictory evidence must not be converted into a confident score.
7. **Reproducibility:** every report records the source set, adapter versions, scoring-policy version, and research-run timestamp.
8. **Explain confidence:** confidence is evidence quality and corroboration, not a probability of future price movement.
9. **Respect licensing and rate limits:** each adapter documents access method, attribution requirements, retention constraints, rate limits, and whether commercial use requires a paid plan.
10. **No fabricated coverage:** disconnected sources show as unavailable, never as healthy or live.

## 2. Source network by intelligence domain

The following is the maintained source catalogue. Availability, commercial terms, API access, and endpoint coverage must be verified before enabling each adapter. Five adapters currently exist: CoinGecko asset lookup/snapshot (key required), Binance Spot, Coinbase Exchange, Kraken Spot, and DeFiLlama public protocol/chain TVL snapshots. Adapter existence is not a health or licensing assertion.

| Domain | Candidate sources | What NEXORA can establish |
|---|---|---|
| Market prices and liquidity | CoinGecko, CoinMarketCap, Binance public market data, Coinbase Exchange, Kraken | Venue/provider-specific price, volume, spreads, market pairs, liquidity signals |
| Protocol fundamentals and DeFi | DeFiLlama, official protocol analytics, Token Terminal (where licensed) | TVL, fees, revenue, protocol metrics, chain/protocol comparisons |
| On-chain activity | Etherscan, Blockscout, Solscan, blockchain RPC providers, Dune queries | Contract events, transactions, holders and activity metrics within each source's coverage |
| Token supply and unlocks | Official token contracts, project docs, Tokenomist/Unlocks-style specialist datasets where licensed | Contract-reported supply, vesting schedules, unlock events; distinguish on-chain facts from disclosed schedules |
| Governance and development | Official governance forums, Snapshot, Tally, project GitHub repositories, release notes | Proposals, votes, code changes, releases, issue activity |
| Security and incidents | Official incident/status pages, audit reports, Immunefi disclosures, CertiK/SlowMist publications, public exploit postmortems | Disclosed vulnerabilities, audit scope, incident timelines, remediation evidence |
| Regulation and institutions | SEC, CFTC, ESMA, FCA and other relevant regulator publications; official company/institution releases | Primary regulatory actions, filings, policy notices, institutional announcements |
| News and ecosystem discovery | Reputable crypto publications, project announcements, exchange announcements, curated RSS feeds | Discovery leads and reported events; news alone does not prove on-chain or technical claims |
| Social and community signals | Public X posts, Reddit, Discord/Telegram announcements when accessible and permitted | Early signals and sentiment only; never treat engagement or anonymous claims as verified facts |

**Source hierarchy:** primary evidence (on-chain records, official filings, official governance records, project repositories and signed announcements) is preferred for claims within its scope. Specialist data providers and aggregators are useful for discovery and cross-checking. Media and social content are leads unless independently corroborated.

## 3. Adapter architecture

Implement a provider-neutral adapter contract. Each adapter should expose:

- `id`, `displayName`, `domainCoverage`, `sourceType`, `trustProfile`
- `healthCheck()` and `capabilities()`
- typed fetch methods with explicit query parameters and pagination
- normalized observations plus the untouched/raw response reference where retention is permitted
- provider event/update timestamp, retrieval timestamp, request ID, endpoint, and source URL
- rate-limit, timeout, partial-response, schema-drift, and unavailable states
- licensing/attribution metadata and configured plan requirements

Suggested structure:

```text
app/lib/intelligence/
  contracts/
    source.ts
    observation.ts
    claim.ts
    research-run.ts
  registry/
    providers.ts
    source-health.ts
  adapters/
    market/coingecko.ts
    market/binance.ts
    market/coinbase.ts
    defi/defillama.ts
    onchain/etherscan.ts
    onchain/rpc.ts
    governance/snapshot.ts
    development/github.ts
    security/official-disclosures.ts
    regulation/official-filings.ts
  pipeline/
    collect.ts
    normalize.ts
    deduplicate.ts
    correlate.ts
    verify.ts
    score.ts
```

Do not make every provider a mandatory dependency. The orchestrator selects sources by claim type, chain, asset, access tier, freshness requirement, and availability.

## 4. Canonical evidence model

Every observation should carry at least:

- `observationId`, `researchRunId`, `entityId`, `claimKey`
- `value`, `unit`, `rawValue`, `normalizationVersion`
- `sourceId`, `sourceName`, `sourceType`, `sourceFamily`, `upstreamSources[]`
- `sourceUrl`, `endpoint`, `providerRecordId`
- `eventAt`, `publishedAt`, `providerUpdatedAt`, `observedAt`, `processedAt`
- `freshness`, `verificationStatus`, `verificationMethod`
- `limitations[]`, `licenseClass`, `rawPayloadHash`

A claim is a separate object that references one or more observations:

- statement and scope
- supporting observation IDs
- contradicting observation IDs
- evidence sufficiency
- confidence band and rationale
- analyst/model interpretation, clearly labelled
- last evaluated timestamp and policy version

Never store a model summary as if it were a source observation.

## 5. Corroboration and conflict resolution

For every material claim:

1. Discover candidate sources relevant to the claim.
2. Collect observations concurrently within provider-specific limits.
3. Normalize units, currencies, chain identifiers, contract addresses, and time windows without destroying original values.
4. Deduplicate records and identify shared upstream data.
5. Group sources into independent source families.
6. Compare observations only when their definitions, scope, units, and time windows are compatible.
7. Mark agreement, partial agreement, conflict, stale evidence, or insufficient coverage.
8. Seek primary evidence to resolve conflicts where possible.
9. Preserve unresolved disagreement and show it to the user.

Do not count ten downstream aggregators that copy the same feed as ten independent confirmations. Corroboration strength depends on independent origin, directness, methodological transparency, freshness, and source reliability.

## 6. Verification states

Use explicit states with deterministic entry criteria:

- `UNVERIFIED`: one observation or no independent corroboration.
- `PARTIALLY_VERIFIED`: some independent support, but scope or important details remain unconfirmed.
- `VERIFIED`: claim-specific threshold met with compatible independent evidence; primary source preferred where available.
- `DISPUTED`: credible observations materially conflict.
- `STALE`: evidence exceeds the domain-specific freshness policy.
- `FALSE`: contradicted by sufficiently strong evidence; preserve the contradicting sources and rationale.
- `INSUFFICIENT_EVIDENCE`: no defensible conclusion can be made.

Verification must be claim-specific. A verified market-price observation does not verify a project's security, legitimacy, adoption, or investment outlook.

## 7. Freshness and source health

Freshness windows must be configured by domain rather than globally. Market quotes may require minute-level freshness; governance, audit, and regulatory records can remain relevant for longer, but should still show publication and retrieval dates.

Track source health independently from source truth:
- operational state: connected, degraded, rate-limited, unavailable, not configured
- last successful collection
- latency and error rate
- schema validation failures
- quota remaining when provider exposes it

A healthy API can return incorrect or stale information; a failed API does not make its last observation false.

## 8. Intelligence synthesis and scoring

Opportunity and Risk are separate assessments, not opposite ends of one scale.

Each score must include:
- dimension and sub-factor
- evidence IDs supporting and opposing the assessment
- weight and scoring-policy version
- confidence/evidence sufficiency
- missing-data penalty or explicit not-assessed state
- counter-thesis and disconfirming evidence
- change history and explanation of score movement

Do not publish a numeric score until minimum evidence coverage and independent-source requirements for that dimension are satisfied. Model agents may propose hypotheses and identify gaps; deterministic policy and evidence references govern whether a conclusion can be published.

## 9. User-facing experience

The interface should make the evidence network inspectable:

- **Source map:** sources grouped by domain, operational health, and last successful collection.
- **Evidence ledger:** each claim expands to show exact provider, URL, timestamps, raw/normalized value, and verification state.
- **Source comparison:** side-by-side observations with compatible units and time windows.
- **Conflict alerts:** explain exactly what differs and which source reported each value.
- **Coverage gaps:** state which domains were not checked and why.
- **Confidence explanation:** show independent source count/families, primary-source coverage, freshness, and unresolved conflicts.
- **Research timeline:** show discovery, collection, verification, synthesis, and report-generation events.

The product must never show a generic "Sources: 12" count without allowing users to inspect which sources support which claims.

## 10. Delivery sequence

### Phase A — Evidence foundation
- Replace single-provider evidence assumptions with canonical source/observation/claim contracts.
- Build provider registry, adapter interface, source health, provenance persistence.
- Keep CoinGecko as one market adapter; do not treat it as the canonical truth source.
- Add unit and contract tests for adapter failures, missing timestamps, schema drift, duplicate origins, and conflicting values.

### Phase B — First independent source groups
- Market: CoinGecko + at least two exchange-native feeds (e.g. Binance and Coinbase/Kraken).
- DeFi: DeFiLlama plus official protocol metrics/docs where applicable.
- Development/governance: GitHub + official governance source.
- On-chain: explorer API or RPC-backed adapter for selected chains.
- Show partial coverage honestly when a source is unavailable or credentials are missing.

### Phase C — Verification engine
- Claim-level source selection and source-family independence.
- Conflict detection and primary-source resolution.
- Domain-specific freshness rules and transparent confidence rationale.

### Phase D — Full intelligence synthesis
- Security, tokenomics, unlocks, regulation, institutions, and news adapters.
- Independent Opportunity/Risk scoring, counter-thesis, red-team review.
- Watchlist monitoring, alerts, historical evidence and report exports.

### Phase E — Production readiness
- Authentication, tenant isolation, distributed rate limiting, quotas, audit logs.
- Provider licensing review, secrets management, retention controls, observability.
- Evaluation datasets and regression tests for false positives, missed conflicts, and unsupported claims.

## 11. Current implementation status

At the time this specification is added, the application has a CoinGecko Demo adapter and a single-provider snapshot route only. The multi-provider network, source-family analysis, durable evidence store, corroboration engine, and production security controls are target work, not completed functionality.

The current CoinGecko observations must remain labelled provider-reported and unverified until corroborated. Do not present the architecture in this document as already operational.


## 12. Comprehensive source inventory and access states

NEXORA must maintain a source registry that includes both currently usable and currently inaccessible sources. "All sources" means all sources discovered, catalogued, and relevant to the defined crypto-intelligence scope—not a claim that every website, private database, or undocumented feed on the internet has been discovered.

### 12.1 Access-state model

Every source record must have one explicit access state:

- `PUBLIC_NO_AUTH`: public endpoint or document accessible without credentials.
- `PUBLIC_KEY_REQUIRED`: public API requiring a developer key.
- `PAID_PLAN_REQUIRED`: endpoint/data tier requires a paid subscription or commercial agreement.
- `USER_AUTH_REQUIRED`: requires a user-authorized OAuth/session or account permission.
- `PRIVATE_PERMISSION_REQUIRED`: private workspace, private repository, private group, or organization-controlled data; only connect with explicit authorization.
- `NETWORK_RESTRICTED`: blocked by geography, IP allowlist, firewall, or network policy.
- `RATE_LIMITED`: source exists but current quota/rate limit prevents collection.
- `TEMPORARILY_UNAVAILABLE`: outage, timeout, DNS, or upstream failure.
- `ENDPOINT_UNKNOWN`: source is identified but no reliable supported endpoint has been confirmed.
- `LICENSE_REVIEW_REQUIRED`: access may exist, but commercial use, retention, redistribution, or attribution terms are unresolved.
- `DISCONTINUED`: source or endpoint is retired.

Do not collapse these states into a generic "offline" label. Show the reason, last checked time, required action, and whether the blocker is technical, commercial, legal, or permission-based. Track integration lifecycle separately (`ADAPTER_EXISTS`, `NOT_INTEGRATED`, `PLANNED`, `DEPRECATED`) and runtime health separately (`NOT_CHECKED`, `HEALTHY`, `DEGRADED`, `UNAVAILABLE`). A public endpoint can therefore be accessible but not integrated, and an implemented adapter can exist without being configured or healthy.

### 12.2 Expanded source families to catalogue

The registry should discover and track sources across these families:

**Market and venue data**
- Aggregators: CoinGecko, CoinMarketCap, CryptoCompare, CoinPaprika, Kaiko, CCData, Coin Metrics, Amberdata, Blockworks Data.
- Centralized venues: Binance, Coinbase Exchange, Kraken, OKX, Bybit, Bitstamp, KuCoin, Gate, Crypto.com Exchange, Deribit, Hyperliquid.
- Decentralized venues and market data: GeckoTerminal, DEX Screener, DexTools, DefiLlama DEX, protocol subgraphs and official pool contracts.
- Derivatives: exchange-native futures/options feeds, funding, open interest, liquidations, basis, options volatility/skew, where endpoints and licensing permit.

**Blockchain and on-chain infrastructure**
- Public RPCs and node providers: Ethereum, Bitcoin, Solana, BNB Chain, Arbitrum, Optimism, Base, Polygon, Avalanche, Cosmos ecosystems and other supported networks.
- Explorers/indexers: Etherscan family, Blockscout instances, Solscan, Tronscan, OKLink, Blockchair and chain-specific explorers.
- Data/indexing platforms: Dune, Flipside, Bitquery, Covalent/GoldRush, The Graph, Subsquid, Bitquery, Allium and provider-specific indexed datasets.
- Direct evidence: transaction receipts, logs/events, verified contract source, token contract state, multisig/treasury addresses and governance execution transactions.

**DeFi, protocol fundamentals and capital flows**
- DeFiLlama, Token Terminal, Artemis, Blockworks Data, protocol dashboards, official subgraphs, lending/DEX/perpetual protocol APIs, bridge analytics, stablecoin dashboards and RWA issuer disclosures.
- Track TVL, fees, revenue, volumes, borrow/lend rates, collateral, utilization, bridge flows, stablecoin supply, staking, liquidations and protocol-specific KPIs with metric definitions.

**Token identity, allocation and unlocks**
- Official token contracts and vesting contracts, project tokenomics documents, governance proposals, foundation/treasury disclosures, Tokenomist and other licensed unlock datasets.
- Distinguish contract-enforced vesting from estimated or manually modelled schedules. Preserve allocation assumptions and recipient labels as attributed claims.

**Security, audits and threat intelligence**
- Official incident reports and status pages, audit firms' published reports, Immunefi disclosures, public bug-bounty programs, exploit postmortems, blockchain security research, vulnerability databases and public security advisories.
- Candidate providers include CertiK, SlowMist, PeckShield, BlockSec, Chainalysis, TRM Labs and other commercial intelligence vendors. Record commercial/API restrictions; do not imply access to proprietary threat feeds.
- Capture audit scope, audited commit/version, date, unresolved findings, remediation evidence, incident impact as reported by the source, and whether a claim is independently reproduced.

**Governance, development and ecosystem**
- Snapshot, Tally, on-chain governance contracts, official forums, Discourse instances, GitHub/GitLab repositories, release feeds, developer docs, grants portals, hackathon results, ecosystem foundations and official status pages.
- Compare proposal text, vote results, quorum, execution transaction, code changes and deployed version; a forum post is not proof of execution.

**News, research, social and narrative**
- Project/exchange announcements, regulator publications, reputable media, research firms, RSS feeds, public social posts, Reddit communities, public Discord/Telegram channels where access and platform terms allow.
- Social posts are leads and sentiment observations, not proof. Preserve author/account identity as displayed, post URL, publication time, collection time, and engagement snapshot; label deleted/unavailable posts as such.
- Paid news terminals, private research, closed groups and private chat feeds remain unavailable until the user supplies a lawful subscription or explicit access authorization.

**Regulation, legal entities and institutional adoption**
- Primary regulator and court sources, government gazettes, official company filings, public company reports, ETF issuer disclosures, custody/bank/exchange announcements, sanctions lists where relevant, and licensed legal/compliance datasets.
- Jurisdiction and effective date are mandatory. Never generalize a single regulator's action to all jurisdictions.

**Funding, investors and company intelligence**
- Official fundraising announcements, investor portfolio pages, corporate registries, public filings, accelerator/grant disclosures, and licensed datasets such as Crunchbase, PitchBook, Messari or other commercial databases.
- Unconfirmed reports remain attributed, unverified claims. Private investor databases require valid subscriptions.

**People, teams and organizational links**
- Official team pages, public professional profiles, GitHub identities, corporate filings, conference bios and attributable public statements.
- Entity resolution must handle aliases and impersonation risk. Do not infer private personal details or treat matching names as proof of identity.

**Infrastructure, ecosystem and operational risk**
- Cloud/service status pages, RPC/provider status, bridge status, chain sequencer status, validator dashboards, incident feeds, domain/certificate transparency records and public repository release/security advisories.
- Track dependency concentration: a source may fail because the upstream chain, RPC, indexer, CDN, or data vendor failed.

**Macro and cross-market context**
- Central bank and government releases, economic calendars, public market indices, rates, FX, commodities and official statistical agencies, plus licensed market data providers.
- Store the macro source and observation time; do not blend delayed public data with live crypto quotes without marking the time mismatch.

### 12.3 Discovery of new sources

The source registry should support a recurring discovery process:
1. Search official documentation, developer portals, public datasets, research publications, ecosystem directories, and vendor catalogues for new relevant sources.
2. Record candidate source, domains covered, data types, official documentation URL, access method, pricing/plan notes, license status, geographic restrictions, and discovery timestamp.
3. Verify the source identity and endpoint against official documentation before enabling it.
4. Run a controlled connectivity/schema probe where legally and technically permitted.
5. Add it as `NOT_INTEGRATED` or `ENDPOINT_UNKNOWN` until adapter implementation and tests are complete.
6. Recheck source health and plan requirements on a schedule; do not assume a previously working endpoint remains available.

Automated discovery must not bypass authentication, paywalls, CAPTCHAs, access controls, robots restrictions, rate limits, or platform terms. It may catalogue the existence of a blocked source and request the correct authorization.

### 12.4 Source registry minimum fields

```ts
type SourceAccessState =
  | "PUBLIC_NO_AUTH" | "PUBLIC_KEY_REQUIRED" | "PAID_PLAN_REQUIRED"
  | "USER_AUTH_REQUIRED" | "PRIVATE_PERMISSION_REQUIRED"
  | "NETWORK_RESTRICTED" | "RATE_LIMITED" | "TEMPORARILY_UNAVAILABLE"
  | "ENDPOINT_UNKNOWN" | "LICENSE_REVIEW_REQUIRED"
  | "DISCONTINUED";

interface IntelligenceSource {
  id: string;
  name: string;
  canonicalUrl: string;
  documentationUrl?: string;
  domains: string[];
  dataTypes: string[];
  sourceType: "PRIMARY" | "EXCHANGE" | "AGGREGATOR" | "INDEXER" | "MEDIA" | "SOCIAL" | "COMMERCIAL_DATA";
  sourceFamily: string;
  accessState: SourceAccessState;
  integrationStatus: "ADAPTER_EXISTS" | "NOT_INTEGRATED" | "PLANNED" | "DEPRECATED";
  healthState: "NOT_CHECKED" | "HEALTHY" | "DEGRADED" | "UNAVAILABLE";
  accessRequirements: string[];
  commercialUse: "ALLOWED" | "RESTRICTED" | "UNKNOWN" | "PROHIBITED";
  attributionRequirements: string[];
  geographicRestrictions: string[];
  lastDiscoveredAt: string;
  lastCheckedAt?: string;
  lastSuccessfulAt?: string;
  healthReason?: string;
  adapterId?: string;
}
```

### 12.5 User-facing inaccessible-source reporting

For each research run, show:
- sources queried successfully;
- sources queried but returning partial data;
- sources not queried because no adapter exists;
- sources blocked by missing API key, paid plan, user permission, or license review;
- sources temporarily unavailable or rate-limited;
- source families absent from the investigation.

A report must say, for example, "Exchange-native derivatives feeds were not checked: no credentials configured" rather than imply derivatives risk was clear. Missing coverage must lower evidence sufficiency and may block scoring.

### 12.6 Operational boundaries

NEXORA may use public endpoints, official APIs, user-authorized integrations, and properly licensed commercial feeds. It must not:
- bypass paywalls, authentication, CAPTCHAs, IP controls, or private-group membership;
- use stolen, leaked, purchased-from-unknown-origin, or otherwise unauthorized credentials;
- scrape private accounts or private communications without explicit authorization;
- misrepresent access to proprietary datasets;
- redistribute provider data contrary to license terms.

This is a capability and compliance boundary, not a reduction in intelligence ambition. The system should catalogue inaccessible intelligence requirements, identify the exact blocker, and tell the user what legitimate access would unlock.


## 13. Implemented source inventory (2026-12-30)

The application now includes a structured, typed catalogue in `app/lib/intelligence/source-catalog.ts` and a read-only inventory endpoint at `GET /api/sources`.

- Current curated inventory: **75 source records** spanning the 16 canonical intelligence domains.
- The catalogue records canonical URL, documentation URL where identified, data types, source kind, source-family key, access state, access requirements, commercial-use review state, attribution notes, geographic restrictions, adapter identifier where one exists, and integration notes.
- Filters: `domain`, `accessState`, and free-text `q`.
- Summary response: total records, access-state counts, integration-lifecycle counts, runtime-health counts, domain coverage counts, and adapter identifiers present in code.
- Invalid domain/access filters and overlong search terms return explicit 400 errors.
- The endpoint is read-only and does not probe third-party services.

**Important status boundary:** this is a curated source catalogue, not yet a persistent PostgreSQL source registry or automated discovery/health-monitoring service. Only the CoinGecko adapter currently exists in application code, and it still requires a server-side key and a successful runtime health check. The inventory must not mark any provider `CONNECTED` merely because its API documentation or public website exists. No additional provider is claimed as integrated by this catalogue. The inventory explicitly separates access state, adapter lifecycle, and runtime health; every source currently defaults to `NOT_CHECKED`, and only CoinGecko is tagged `ADAPTER_EXISTS`.

Before commercial activation, each provider's current API documentation, endpoint availability, pricing, attribution, retention, and redistribution terms must be checked for the exact product tier and intended use. Access labels are discovery metadata and may need revalidation as provider terms change.


### 13.1 Separate access, integration, and health

The runtime catalogue deliberately models three independent dimensions:

- **Access:** whether a source requires no credentials, a key, a paid plan, user authorization, private permission, or has a licensing/network/availability blocker.
- **Integration lifecycle:** whether an adapter exists in code, is not integrated, is planned, or is deprecated.
- **Runtime health:** whether a recent probe has not been run, succeeded, degraded, or failed.

This prevents a public API from appearing connected merely because it is public, and prevents an adapter in source control from being represented as healthy without a successful probe. Current catalogue records default to `NOT_CHECKED`; CoinGecko is marked `ADAPTER_EXISTS`, not `HEALTHY`.


## 13. Maintained source registry — 182 records

The application registry has been expanded to **182 distinct source records** across the 16 canonical intelligence domains. The full, generated inventory is maintained in [`SOURCE_CATALOG.md`](./SOURCE_CATALOG.md); the executable registry is `app/lib/intelligence/source-catalog.ts`, exposed through `GET /api/sources`.

The expanded set includes institutional market-data vendors; additional centralized venues; derivatives and prediction markets; protocol-native DEX sources; chain RPCs and chain-specific explorers; wallet/on-chain analytics; security scanners and audit firms; NFT data; governance platforms; research publishers and media; decentralized social publishing; corporate intelligence; regulators; central banks and macro datasets; stablecoin issuer disclosures; and token launch/fundraising discovery.

The registry is intentionally not a claim that 182 integrations are live. At this revision, CoinGecko remains the only implemented application adapter. All other entries remain catalogue candidates until an adapter is implemented and tested. Their health remains `NOT_CHECKED`; the source API must never translate catalogue presence into connection status.

### 13.1 Completeness and ongoing discovery

“Comprehensive” means a broad, maintained register of discovered sources relevant to the defined product scope, not a mathematically exhaustive list of every internet endpoint, private dataset, project-specific API, chain deployment, or future provider. Discovery should be continuous. Register distinct chain-specific explorers, RPC endpoints, protocol subgraphs, official project feeds, and governance forums separately when they have a distinct operator, endpoint, terms, or failure domain. Avoid duplicate aliases and duplicate downstream aggregators that would inflate corroboration counts.

### 13.2 Source admission gates

Every new source must pass identity and official-documentation verification, data-capability mapping, access/plan review, commercial-use and retention review, source-family/upstream mapping, and endpoint/schema probing before integration. Until then, keep it `NOT_INTEGRATED` and `NOT_CHECKED`, or `ENDPOINT_UNKNOWN` when no supported endpoint is confirmed. Paid, private, and permissioned sources may be catalogued but cannot be queried without the required lawful subscription or authorization.


## 14. First independent exchange market adapters

The application now implements three exchange-native spot-market adapters alongside CoinGecko's asset metadata/search adapter:

- Binance Spot 24-hour ticker (BASE/USDT)
- Coinbase Exchange product 24-hour stats (BASE-USD)
- Kraken public ticker (BASE/USD; BTC maps to XBT)

They are exposed through `GET /api/market/venues?symbol=BTC`. Each result preserves source ID, source family, venue pair, quote currency, retrieval time, and provider timestamp when supplied. Partial failure is represented per venue rather than collapsing the entire request. The implementation does not treat USD and USDT as interchangeable. Missing provider event times remain null. These are spot market snapshots only, not derivatives or depth feeds.

The adapters are now registered as implemented in the source catalogue. Catalogue health remains `NOT_CHECKED` until a dedicated health monitor persists successful probes; a successful request response is not a permanent health guarantee.


## 12. AI-led system-wide intelligence orchestration

The platform-wide AI orchestration contract is defined in [`AI_ORCHESTRATION.md`](./AI_ORCHESTRATION.md). It extends this source/evidence architecture into a shared intelligence fabric across all product modules.

Core requirements:
- All source observations, claims, entities, events, relationships, assessments, and reports participate in one canonical, provenance-aware graph.
- Specialized agents handle discovery, market structure, on-chain, DeFi, tokenomics, security, governance/development, news/social, regulation/institutions, entity resolution, correlation, verification, red-team review, synthesis, and editorial transformation.
- Agents propose structured, evidence-linked outputs. Deterministic adjudication validates citations, source-family independence, freshness, conflicts, scope, and evidence thresholds before publication.
- Shared module read models prevent Discover, Research, Market, Risk, Watchlists, Reports, AI Workspace, and Editorial Studio from developing disconnected or contradictory views.
- New evidence triggers targeted re-evaluation of dependent claims and assessments while preserving historical snapshots.
- Model outputs, prompts, versions, tool calls, costs, and policy decisions are auditable. Source content is untrusted input and prompt-injection controls are mandatory.

AI is used for semantic extraction, relationship discovery, hypothesis generation, contradiction analysis, query planning, and explanation. Deterministic code governs arithmetic, timestamps, source-family counting, and publication gates. Model self-reported confidence is not accepted as evidence quality.

This is a target architecture, not a claim of a live AI runtime. The model gateway, persistent graph, durable orchestration, and agent runtime remain unimplemented until delivered and tested.


## 15. Executable evidence correlation slice

`app/lib/intelligence/evidence-correlation.ts` implements the first deterministic correlation engine. It is intentionally separate from AI synthesis: models may propose semantic links and hypotheses later, but this module owns exact fingerprints, freshness, source-family counting, and numeric conflict thresholds.

The engine:
- validates unique evidence IDs, source identity, timestamps, and finite numeric values;
- groups exact normalized duplicates without dropping or mutating the underlying observations;
- resolves registered direct/transitive upstream lineage and excludes dependent source families from independent corroboration;
- applies claim-specific freshness windows and marks stale/future observations accordingly;
- compares numeric observations only when claim key and unit match, preserving quote-currency distinctions;
- returns claim-level duplicate clusters, conflicts, independent families, dependent source IDs, and explicit adjudication status.

The market venue endpoint now includes an `evidenceCorrelation` result for successful venue last-price observations. The initial policy uses a 0.5% relative spread plus a small absolute floor for dispute detection; this is a conservative engineering default for the demo market slice, not a universal threshold. Corroboration means at least two fresh source families with no registered upstream dependency; it does not prove truth or authorize an Opportunity/Risk score.

**Known limits:** exact fingerprints do not detect semantic paraphrases; lineage quality depends on source-registry metadata; quote conversion, pair liquidity, market manipulation, and claim-scope equivalence are not inferred. The current exchange adapters have no upstream aggregator lineage because they query exchange-native endpoints directly. The engine is stateless and does not yet persist correlation decisions to PostgreSQL.
\n\n## Implemented DeFiLlama adapter (2026-12-31)\n\nThe app exposes `GET /api/defi?view=protocols&q=<query>` and `GET /api/defi?view=chains` using the documented free endpoints `/protocols` and `/v2/chains` on `api.llama.fi`. The adapter validates arrays and numeric TVL fields, filters malformed/negative values, retains source identity/family and retrieval timestamp, and deliberately leaves provider update time null. Results are provider-reported aggregates; they are not direct chain proofs and are not independent of data sources they aggregate. The endpoint uses a 60-second shared cache with 120-second stale-while-revalidate. Paid/pro-only endpoints are not used. See https://api-docs.defillama.com/.\n