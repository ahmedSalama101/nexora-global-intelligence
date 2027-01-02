# Changelog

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
