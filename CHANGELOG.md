# Changelog

## 2.8.0 — 2027-01-02
- Widened the universe from crypto to every instrument the venues list. Binance USD-M publishes
  `underlyingType` values `COIN`, `EQUITY`, `HK_EQUITY`, `KR_EQUITY`, `TW_EQUITY`, `CN_EQUITY`,
  `COMMODITY`, `INDEX`, `FX` and `PREMARKET`, and OKX publishes `instCategory` `1`, `3` and `4` for
  crypto, equity and commodity on both swap and spot. A crypto-only cycle was leaving most of the
  listed universe unread.
- Added `providers/universe_inventory.py`: one runnable command that enumerates Binance spot, USD-M
  and COIN-M and OKX spot and swap, and classifies every instrument from the venue's own metadata.
  It prints counts per venue and per class, writes the full record set, replays from cache with
  `--offline`, and fails with `--strict` when any instrument cannot be classified. Nothing is
  classified by guessing a ticker.
- Added `providers/asset-class-map.json`: the classification map, with the source of every entry, and
  the few cases a venue does not classify itself (gold-backed spot tokens, crypto index bases).
- Reference run at 2027-01-02T11:55Z: 6,619 instruments listed, 4,086 tradeable, 0 unclassified.
  Tradeable by class: 3,261 crypto, 763 tokenized equity, 23 commodity, 2 index, 4 FX, 3 premarket
  equity. Non-trading statuses observed and now excluded with a count: 2,387 Binance spot `BREAK`,
  145 USD-M `SETTLING`, 1 `PENDING_TRADING`.
- Added `providers/universe-registry.md`: the endpoints, the classifying field on each venue, the
  reference run counts, the identity notes that change an analysis, and what the inventory cannot
  know. Identity notes recorded: `NVDAUSDT` (index 131.66), `NVDUSDT` (4.7459) and `NVDLUSDT` are
  three different instruments; OKX spot equity pairs carry an `X` prefix while OKX swap pairs do not;
  of 255 tradeable Binance equity contracts, 203 have an OKX counterpart, 53 do not, and OKX lists 57
  Binance does not.
- Added `engines/asset-class-routing.md`: the class-to-method matrix, the routing rules, the identity
  rule for colliding tickers, and the cross-class comparison rule (scores are per-class heuristics, so
  classes are compared on tradability, evidence and plan quality, never on a blended number).
- Added `engines/tokenized-equity-analysis.md`: contract identity, primary session and clock,
  fundamentals and filings by jurisdiction, premium against the venue index with liquidity, funding,
  contract mechanics, dated catalysts, pre-IPO specifics, plan requirements and abstention triggers.
- Added `engines/commodity-index-fx-analysis.md`: physical balance and inventories, supply policy,
  curve and carry, macro transmission, index composition, FX carry and quoting convention, contract
  mechanics, and an explicit list of crypto gates that do not apply.
- Added `evaluation/asset-class-gates.md`: shared gates for every class, per-class gates, the
  gate-substitution prohibition with the live case that produced it (two energy contracts rejected for
  failing crypto gates that cannot exist for a cash-settled commodity), the coverage gate and the
  cross-class selection gate.
- Wired the class layer into the existing contracts without changing crypto behaviour: the operating
  sequence builds the universe before any market-wide sweep, the daily trading workflow refreshes and
  filters by class, the operations cycle records the inventory in its cycle record,
  `engines/trading-setup.md` routes by class, `core/scoring-model.md` maps dimensions per class instead
  of scoring them zero, and the quality gates gained the coverage gate.
- Added `tests/asset-class-scenarios.md`: 14 behavioural scenarios for coverage, metadata-driven
  classification, ticker collisions, gate substitution, session state, earnings inside the horizon,
  premium without liquidity, unknown classes, non-trading statuses, cross-class shortlists, preserved
  crypto behaviour, missing primary-market data, crypto indices and reproducibility.

## 2.7.1 — 2027-01-02
- Added a post image standard to `editorial/playbook.md`: every post ships with an image, at 1080x1080
  for Binance Square, carrying the ticker, the thesis and the plan levels, with a research disclaimer
  line. The image is bound to the same claim set as the text: no number that is not in the post, no
  fabricated chart, no prediction imagery, and every digit verified by reading the rendered image back
  before sending.
- Stated the consistency rule: editing a post regenerates its image in the same change, so an image can
  never carry an older level than the text.

## 2.7.0 — 2027-01-02
- Added `providers/registry.md`: every data provider the skill uses, each of its official hosts tested
  from the runtime environment, which host answered, which refused, and the verification date.
- Added `providers/check_providers.py`: a runnable, standard-library coverage check that tests 25
  providers and exits non-zero when a required one is unreachable. Every cycle now starts with it.
- Fixed Binance instead of dropping it. The canonical API hosts (`api.binance.com`, `api1` to `api4`,
  `api-gcp`, `fapi`, `dapi`) return HTTP 451 for this location, but the provider's own website host
  `www.binance.com` serves the same public paths: `/api/v3` spot, `/fapi/v1` USD-M futures,
  `/dapi/v1` coin-M futures and `/futures/data` open-interest history all return data, as does the
  official market-data endpoint `data-api.binance.vision`.
- Recorded Bybit as unreachable after testing six of its own API domains (all HTTP 403, one TLS
  failure, one host that does not resolve). No official path works from here, so no module depends
  on it and the output says so.
- Recorded the other provider-level findings: Coinbase International returns an HTML shell, CoinGlass
  public API is retired and v4 needs a key, CoinDesk direct feeds return 429 while the syndicated feed
  works, Sui public JSON-RPC is deprecated in favour of GraphQL, Suiscan's documented path is gone,
  Etherscan V1 is deprecated, and Tokenomist forbids automated access.
- Added the rule that a provider is used only through its own official hosts, and that a mirror,
  proxy or unknown aggregator is never a substitute. Where no official path works, the output states
  the gap instead of inventing a source.
- Known gaps declared in the registry rather than worked around: token unlock schedules (no free API),
  Binance liquidations (no public endpoint), cross-venue liquidation totals (OKX only), Bybit market
  data, and creator-platform metrics.

## 2.6.1 — 2027-01-02
- Added a Provider payload integrity section to `core/evidence-standard.md`: verify an aggregate against its own components, read the provider timestamp rather than the retrieval time, reconcile an aggregate against the sum of its component rows, and keep the rejected payload on the record.
- Added `sweep_log` to the output schema in `SKILL.md` and to the discovery step, so a dossier states its universe, gates, rejections, deferrals and unscanned areas instead of leaving them implicit.
- Added a Discovery and coverage section to `templates/opportunity-dossier.md`.
- Both rules come from a live run: a market-data aggregate was served with a four-month-old timestamp and did not reconcile with its own component prices, and a provider's aggregate volume disagreed with the sum of its own venue rows by a factor of four.

## 2.6.0 — 2027-01-02
- Restored the three engines that were referenced but missing: `engines/catalyst-scenario.md`, `engines/macro-regulatory.md` and `engines/quantitative-research.md`. They were previously created as directories named `*.md` and deleted on 2026-12-28, which left five of the 26 specialist roles and nine cross-references pointing at nothing. The restored files are written to the house structure (purpose, inputs, method, gates, outputs, handoffs, failure modes, security boundary) and replace the lost stubs rather than copying them.
- Fixed the broken references to those engines in `SKILL.md`, `README.md`, `agents/orchestrator.md`, `core/operating-protocol.md`, `engines/discovery.md`, `engines/tokenomics.md`, `workflows/research-and-monitoring.md` and `editorial/playbook.md`.
- Completed the module maps: added `engines/trading-setup.md`, `workflows/daily-trading-intelligence.md`, `workflows/learning-and-calibration-cycle.md`, `editorial/binance-square-creator-intelligence.md`, the three intelligence memory and prediction templates, and the five behavioural scenario files that were reachable only by accident.
- Resolved the duplicated module names: `engines/tokenomics.md` is now titled Tokenomics Specification and cross-links the operating procedure in `engines/tokenomics-intelligence.md`; `security/operational-security.md` and `security/operations.md` now state their scope and link each other.
- Removed stale in-file version stamps (`v2.0`) from `engines/discovery.md` and `engines/tokenomics.md`; the changelog is the single source of version truth.
- Added `tests/check_references.py`, a runnable standard-library check that fails on a missing referenced module, an unmapped module, or a version disagreement between README, SKILL and CHANGELOG.

## 2.5.0 — 2027-01-02
- Added Autonomous Research & Intelligence Operations for recurring and event-triggered research cycles.
- Added explicit discovery, watchlist, investigation, catalyst and editorial queue contracts with append-only state transitions.
- Added event-driven re-investigation, watchlist admission/exit rules, cycle reporting and host-scheduler/persistence boundaries.
- Added reusable operations-cycle and watchlist records plus 25 behavioral scenarios.
- Integrated autonomous operations into the primary skill and orchestrator without adding another specialist role or background-service claim.


## 2.4.0 — 2027-01-02
- Added a platform-aware Distribution & Growth Engine focused on authentic audience value and original research angles.
- Added a repeatable workflow for current policy review, hook and format experiments, human approval and measured learning.
- Added 12 behavioral scenarios covering manipulation, analytics integrity, policy freshness and editorial safeguards.
- Integrated distribution routing into the primary skill and orchestrator without adding another specialist role.
- Rebased the feature on the current 2.3.0 main branch, preserving intelligence memory, prediction and deliberation protocols.

## 2.3.0 — 2027-01-02
- Added host-neutral Intelligence Memory protocol with entity/event identity, provenance, freshness, deduplication and append-only corrections.
- Added an immutable Prediction Ledger with pre-outcome registration, deterministic resolution rules and proper scoring safeguards.
- Added Cross-Agent Deliberation with independent first passes, adversarial challenge, verifier arbitration and preserved dissent.
- Added a learning and calibration workflow, three reusable record templates and 30 behavioral validation scenarios.
- Clarified that persistence depends on host capabilities; no database, runtime or predictive-performance claim is implied.

## 2.2.0 — 2027-01-02
- Added seven dedicated specialist agents for early opportunity discovery, whale/on-chain intelligence, derivatives and market microstructure, protocol security risk, catalyst/macro events, quantitative validation and adversarial thesis auditing.
- Added a formal specialist team charter with clear ownership, routing matrix, execution graph, handoff contracts and independence rules.
- Expanded orchestration from 19 to 26 bounded specialist roles while preserving the read-only, evidence-first operating model.
- Added 25 validation scenarios covering specialist boundaries, source quality, market data, security, quantitative bias and abstention.

## 2.1.0 — 2027-01-02
- Added dedicated Technical Analysis, Fundamental Analysis and Crypto Trading Strategist agents.
- Expanded orchestration to 19 bounded specialist roles with explicit handoffs and output contracts.
- Added multi-timeframe technical data integrity, project/token fundamental diligence and cross-discipline conditional trade-plan qualification.
- Preserved read-only boundaries, no-secret handling, independent verification, separate opportunity/risk scores and NO TRADE abstention.

## 2.0.0 — 2026-12-28
- Established NEXORA identity and platform-independent crypto intelligence scope.
- Added multi-agent orchestration and independent verification.
- Added discovery, on-chain, tokenomics, security, macro and editorial standards.
- Separated opportunity and risk scoring.
- Added evidence freshness, counter-thesis, lifecycle and evaluation rules.
- Enforced read-only defaults and prohibited financial execution.
