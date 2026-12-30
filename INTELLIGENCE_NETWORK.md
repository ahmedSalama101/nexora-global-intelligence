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

The following is a proposed source catalogue. Availability, commercial terms, API access, and endpoint coverage must be verified before enabling each adapter.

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
