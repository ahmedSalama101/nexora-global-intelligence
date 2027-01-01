# Coin Tracking Intelligence Engine

**Purpose.** Turn one-time token research into a repeatable, point-in-time monitoring process. The engine maintains an auditable timeline for each resolved asset, detects material changes, revisits the thesis and closes the loop against observed outcomes.

**Owner.** Orchestrator, delegated to agents/coin-tracking-agent.md. This engine does not publish directly and does not execute financial actions.

**Inputs**
- A canonical asset identity (chain + contract or verified native-asset ID; ticker alone is insufficient).
- A prior tracking record, or an explicit request to create a new baseline.
- A stated horizon and available read-only sources.
- Timestamped market, technical, derivatives, on-chain, tokenomics, catalyst, governance, macro and security observations as relevant.

**Outputs**
- Immutable, ordered observations.
- A current thesis version and counter-thesis.
- A material-change classification.
- Separate opportunity and risk assessments, or Not Assessed.
- Observable confirmation/invalidation conditions and next review time.
- A short change brief only when the evidence changes the state or next action.

## 1. Identity and record initialization
1. Resolve the asset to canonical identity before querying market data. Record ticker aliases, chain, contract, decimals and canonical provider identifiers where available.
2. Distinguish native assets, wrapped assets, bridged representations and project/protocol entities.
3. If multiple candidates share a ticker, mark identity ambiguous and stop directional analysis.
4. Assign a stable tracking_id and entity_id. A new listing, rename or migration does not silently create a new entity; link the transition with dated evidence.
5. If no prior record exists, create a baseline and explicitly set comparison_status: NO_PRIOR_SNAPSHOT.

## 2. Baseline snapshot
Collect only metrics supported by available, attributable sources. For each value record:
- metric name and precise definition;
- value, unit, quote currency and supply/volume basis where applicable;
- venue, pair, chain or contract;
- timeframe and aggregation method;
- event/observation time and retrieval time in UTC;
- source URL, tier, freshness and label;
- known limitations, missing fields and provider methodology.

Potential dimensions:
- **Market:** spot price, return over fixed windows, volume, spread, depth, volatility and venue concentration.
- **Technical:** trend structure, swing highs/lows, moving averages, RSI/MACD or other named indicators, timeframe and parameter settings. Indicators are descriptions, not standalone proof.
- **Derivatives:** open interest, funding, basis, liquidations and long/short measures only when definitions and venue coverage are clear. Open interest does not reveal direction by itself.
- **On-chain:** active addresses, transfers, fees, TVL, liquidity, exchange flows and holder concentration, with label confidence and chain scope.
- **Tokenomics:** circulating/total/max supply basis, emissions, vesting, unlock schedules and executed versus scheduled unlocks.
- **Catalysts and governance:** official event, owner, date, mechanism, status and originating artifact.
- **Security and operations:** confirmed incidents, audit scope, upgrade authority, pauses and remediation.
- **Macro and market structure:** only when the causal channel is explicit and sourced.

Do not require every dimension for every asset. Mark unavailable dimensions Not Assessed; never convert missing data to zero.

## 3. Observation normalization and deduplication
1. Normalize units, quote currency, timeframes and metric definitions before comparing observations.
2. Never splice candles or volume from different venues as if they were one continuous series without a documented aggregation method.
3. Preserve raw source values alongside normalized values and the transformation method.
4. Assign one event ID to each originating event. Reposts, copied commentary and provider refreshes are coverage, not new catalysts.
5. Store every observation append-only with a pointer to the previous observation. Corrections create a superseding observation; they do not rewrite history.
6. Compare only snapshots with compatible definitions and freshness classes.

## 4. Thesis versioning
Every thesis version must include:
- thesis ID, version, created time and review horizon;
- direction: bullish, bearish or neutral; this is an analytical state, not a trade instruction;
- core mechanism and evidence set;
- base, bull and bear conditional scenarios;
- strongest counter-thesis and base-rate limitations;
- observable confirmation triggers;
- observable invalidation triggers with thresholds and review dates;
- what would make the thesis wrong fastest;
- separate opportunity and risk assessments with confidence, or Not Assessed;
- conflicts of interest and position disclosures when known.

A thesis cannot be strengthened merely because price moved in its direction. The causal mechanism and evidence must also remain valid.

## 5. Update classification
Each review must use exactly one primary classification:
- NO_MATERIAL_CHANGE — no new originating evidence changes the thesis, risk, lifecycle or next check.
- THESIS_STRENGTHENED — new verified evidence supports the mechanism and no stronger counter-evidence offsets it.
- THESIS_WEAKENED — evidence quality, mechanism or confirmation deteriorates.
- THESIS_INVALIDATED — a pre-registered observable invalidation condition is met.
- CATALYST_REALIZED — a dated catalyst occurred; its actual effect remains separately assessed.
- RISK_ESCALATED — a verified incident, liquidity, governance, concentration or market-structure risk materially worsens.
- RISK_RESOLVED — a previously recorded risk is demonstrably remediated or no longer active.
- DATA_DEGRADED — required observations are missing, stale, contradictory or provider-incompatible.

A classification must cite the exact new evidence and explain what changed since the previous observation. If nothing material changed, do not manufacture an update post.

## 6. Review cadence and alert rules
1. Set cadence from the fastest relevant metric half-life, catalyst proximity, incident severity and user's requested horizon.
2. Every next check has an explicit UTC date/time and reason.
3. Alerts require a defined observable trigger, threshold, data source, evaluation window, cooldown and expiry.
4. Do not describe a watchlist as continuously monitored unless an actual scheduler or event subscription is configured and verified.
5. If the scheduler is unavailable, provide a manual next-check time and mark alert delivery NOT_CONFIGURED.
6. Respect provider terms, rate limits and cache freshness. Do not poll aggressively or bypass access controls.

## 7. Close-loop outcome evaluation
At thesis creation, pre-register the outcome metric, horizon, observation schedule and invalidation conditions. At expiry:
1. Compare the final observed state with the original thesis and every intermediate version.
2. Classify outcome as CONFIRMED_WITHIN_SCOPE, PARTIALLY_CONFIRMED, INVALIDATED, INCONCLUSIVE or NOT_EVALUABLE.
3. Report the denominator and missing observations. Do not count an inconclusive case as a win or loss.
4. Include failed, delisted, migrated and inactive assets to reduce survivorship bias.
5. Preserve the full record and feed misses/false positives into evaluation/validation-protocol.md.
6. Do not claim predictive performance until a reproducible, out-of-sample evaluation passes the validation protocol.

## 8. Editorial integration
Editorial receives only the verified delta:
- what changed since the last check and when;
- why the change matters, labeled as interpretation where applicable;
- the current thesis state and the strongest counterpoint;
- the next observable trigger and its timestamp;
- relevant source links and coverage limitations.

A repeated update with no material change is not a publishable post by default. Avoid trade-call language, urgency, leverage framing, guaranteed outcomes and copycat creator claims. The style reference may inform conversational pacing only; it cannot establish evidence.

## 9. Failure modes
| Failure | Required behavior |
| --- | --- |
| Ticker collision or unresolved migration | Block directional analysis; resolve canonical identity |
| Missing prior snapshot | Establish baseline; state comparison unavailable |
| Mismatched pair, venue or timeframe | Reject comparison or document normalization |
| Stale market/on-chain metric | Mark stale; suppress current-state claim |
| Repost counted as catalyst | Deduplicate to originating event |
| Price movement treated as causal proof | Downgrade to interpretation; seek mechanism |
| No material change | Return no-change status; do not pad editorial |
| Missing scheduler | Manual next check; alert status not configured |
| Thesis invalidation hidden | Preserve record; transition lifecycle with trigger |
| Only successful cases retained | Include misses, losses, inactive and inconclusive outcomes |

## 10. Handoffs
- agents/orchestrator.md: scope, identity, conflicts and final synthesis.
- agents/coin-tracking-agent.md: bounded monitoring task and observation contract.
- agents/verification-agent.md: atomic claims and provenance.
- core/operating-protocol.md: freshness, deduplication, counter-thesis and arbitration.
- core/opportunity-lifecycle.md: state and next-check updates.
- workflows/research-and-monitoring.md W9: recurring monitoring workflow.
- templates/coin-tracking-record.md: canonical record structure.
- evaluation/validation-protocol.md: outcome and process evaluation.
