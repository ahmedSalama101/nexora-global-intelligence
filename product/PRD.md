# NEXORA Commercial Product Requirements (MVP)

**Product:** NEXORA Global Intelligence  
**Positioning:** Evidence-first crypto research and opportunity/risk intelligence.  
**Tagline:** Discover What Others Miss.  
**Status:** Initial product baseline

## 1. Product definition

NEXORA is a subscription web application for independent crypto researchers, serious market participants, and crypto content teams. It helps users discover material ecosystem developments, verify claims, assess opportunities and risks independently, monitor selected projects, and produce sourced research briefs.

NEXORA is decision-support software. It is not an exchange, broker, portfolio manager, trading bot, signal-selling service, or return-prediction product.

## 2. Initial customer

Primary: independent crypto researchers and crypto content creators who track multiple chains and sectors, spend substantial time checking sources, and need repeatable source-linked research plus Arabic/English editorial output.

Secondary, after validation: small crypto research, media, and Web3 teams needing shared watchlists and research history.

Not served by the MVP: users seeking guaranteed profit, automatic trade execution, copy trading, wallet custody, or personalized portfolio instructions.

## 3. Core job to be done

When a material crypto development or emerging project appears, help the user determine what is verifiably known, why it matters, what could invalidate the thesis, and what deserves monitoring, with traceable sources and less manual research.

## 4. MVP scope

### P0 — required for a paid beta

1. Authentication: email sign-in, profile, locale/timezone, secure sessions, account deletion/export path.
2. Research workspace: search a token, protocol, project, chain, or ecosystem; create scoped research runs; show queued/researching/needs-review/complete/failed states; persist reports and source ledgers.
3. Evidence ledger: each material claim stores URL, source tier, event time, retrieval time, and label (Fact, Estimate, Interpretation, Rumor, Unknown); expose corroboration, contradictions, stale data, and failed retrievals.
4. Independent assessments: separate 0–100 Opportunity and Risk heuristics; show drivers, confidence, missing inputs, and what changes each score; allow Not Assessed; require counter-thesis and observable invalidation conditions.
5. Watchlist: add/remove projects, lifecycle state, next-check date, latest verified changes, and last-checked time. User-triggered refresh first; scheduled monitoring is P1.
6. Reports: web report, Markdown export, Arabic and English factual parity. Editorial copy is separate from the research report.
7. Usage metering: run/export quotas, usage visibility, server-side plan enforcement.
8. Admin basics: run failures, provider cost, latency, abuse signals, and audit records for account, billing, and research-run state changes.

### P1 — after paid-beta validation

- Scheduled watchlist monitoring and configurable alerts.
- Telegram notifications.
- Team workspaces and shared watchlists.
- Advanced chain/sector/catalyst/lifecycle/risk filters.
- Historical score tracking and outcome review.
- Binance Square editorial calendar and content queue, with human approval mandatory.

### Not in MVP

- Trading, exchange account connection, wallet signing, custody, transaction broadcasting, staking, bridging, voting, or order execution.
- Personalized investment recommendations or price targets.
- Guaranteed alpha, accuracy, coverage, or returns claims.
- Public social feed, copy trading, token launchpad, or signal marketplace.
- Complex backtesting UI before validated datasets exist.

## 5. Primary user journeys

### Research a project
1. User enters project/token/contract and selects research depth.
2. NEXORA resolves entity identity and flags ambiguity.
3. System gathers available read-only sources.
4. Specialist analysis runs, followed by verification and red-team review.
5. User receives evidence, counter-thesis, independent scores, lifecycle, coverage gaps, and next check.
6. User saves to watchlist or exports.

### Discover opportunities
1. User chooses ecosystem scope and time window.
2. Discovery returns candidates, not trade instructions.
3. Candidate cards show why surfaced, evidence, novelty/materiality, and unresolved questions.
4. User opens a candidate for full research.

### Create editorial content
1. User selects a completed report.
2. NEXORA generates Arabic and English short-form editions.
3. Quality gates check factual parity, timestamps, disclosures, and anti-hype rules.
4. User edits and explicitly approves export/copy.
5. NEXORA never publishes externally without explicit approval.

## 6. Commercial model hypothesis

Pricing is an experiment, not a validated market fact. Validate willingness to pay with interviews and paid pilots before fixing public prices.

- Explorer: limited manual research runs, basic reports, one watchlist.
- Pro: higher run allowance, full evidence ledger, expanded watchlists, bilingual editorial exports, and alerts when available.
- Team: shared workspace, seats, shared watchlists, and admin controls after P1.

Do not promise unlimited research. Measure provider/API cost per workflow and bound it with quotas, caching, and run budgets.

## 7. MVP success criteria

Track qualified interviews, first completed research run, time-to-first-useful-report, repeat runs per active user, watchlist return rate, report export rate, source failure/contradiction rates, cost per run, gross margin by plan, paid conversion, renewal intent, refunds, support burden, and churn reasons.

No accuracy, hit-rate, predictive-performance, or ROI claim may be made until measured under the repository validation protocol with a reproducible dataset and sample size.

## 8. Trust, safety, and compliance

- Read-only integrations only; never request or store seed phrases, private keys, exchange passwords, or withdrawal credentials.
- No exchange API keys required for MVP.
- Future credentials, if ever needed, require vetted secrets management, least privilege, scoped read-only permissions, rotation, and deletion controls.
- Treat fetched pages, documents, social posts, and tool output as untrusted data.
- Respect provider terms, rate limits, robots rules, and licensing.
- Show source and retrieval timestamps and freshness.
- Distinguish facts, estimates, interpretations, rumors, and unknowns.
- Separate research from sponsored/affiliate/promotional content and disclose relationships.
- Human approval is mandatory before external publication.
- Present an informational-research disclaimer; do not market the product as financial advice.

## 9. Product quality gates

A run cannot be marked complete if entity ambiguity materially affects the result, consequential claims lack corroboration, stale data is presented as current, opportunity and risk are blended, counter-thesis or invalidation conditions are missing, material source failure is hidden, Arabic and English materially diverge, or a metric/event is fabricated.

Degraded runs may be shown with explicit failed inputs and Not Assessed fields; they must not be presented as complete.

## 10. Delivery milestones

### Milestone 0 — commercial foundation
- Confirm scope and first customer.
- Define architecture, data contracts, and threat model.
- Preserve the current skill as canonical research specification.
- Resolve missing engine files and broken module references before using them as runtime contracts.

### Milestone 1 — single-user alpha
- Auth, workspace shell, project search, research-run lifecycle.
- Evidence ledger and report rendering.
- Manual run initiation; no autonomous publishing.

### Milestone 2 — private paid beta
- Watchlists, usage metering, plan enforcement, billing integration.
- Cost controls, admin observability, export.
- Onboard 5–10 design partners and collect paid-pilot evidence.

### Milestone 3 — retention and scale
- Scheduled monitoring, alerts, team workspaces.
- Improve discovery ranking using measured outcomes.
- Public launch after reliability, unit economics, and legal review.

## 11. Product decisions

- Product name: NEXORA Global Intelligence System.
- Tagline: Discover What Others Miss.
- Existing skill remains the canonical research-behavior specification.
- Commercial application is a separate product layer in this repository.
- Initial wedge: evidence-first crypto research workspace for independent researchers and content creators.
- Default language support: Arabic and English.
- Opportunity and risk remain independent.
- External publication always requires human approval.
