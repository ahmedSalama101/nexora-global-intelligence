# NEXORA AI Intelligence Orchestration
## System-wide intelligence fabric, agent coordination, and evidence governance

**Status:** Target architecture and implementation contract. This document does not claim that an LLM provider, persistent knowledge graph, or autonomous agent runtime is already connected.

## 1. Product mandate

NEXORA uses AI as a coordinated intelligence layer across the entire product—not as a chat feature attached to a dashboard. Every ingested source record, normalized observation, entity, claim, event, relationship, research run, assessment, watchlist alert, and report must participate in one shared evidence-aware intelligence fabric.

The objective is to improve discovery, cross-domain correlation, verification, prioritization, and decision support while preserving source traceability and deterministic safeguards.

AI must never:
- invent observations, citations, source access, timestamps, or integrations;
- rewrite or discard raw provider evidence;
- treat repeated copies of one upstream feed as independent corroboration;
- convert missing data into a neutral or positive finding;
- publish a score when its evidence gate is not met;
- execute trades, sign transactions, custody assets, or perform state-changing wallet actions.

## 2. System architecture

```text
Sources & Connectors
        |
        v
Ingestion Gateway ---- Source Registry / Access & License Policy
        |
        v
Raw Evidence Vault (immutable references + hashes)
        |
        v
Normalization & Entity Resolution
        |
        v
Canonical Intelligence Graph
(entities, observations, claims, events, relationships, provenance)
        |
        v
AI Orchestrator
  |       |       |        |
  v       v       v        v
Domain  Correlation Verification Red-Team
Agents  Agents     Agents      Agents
  \       |       |        /
   \------v-------v-------/
       Evidence Adjudication
        |
        v
Deterministic Policy & Scoring Gates
        |
        v
Shared Intelligence Read Models
        |
        +--> Discover / Research / Market / Risk
        +--> Watchlists / Alerts / Reports
        +--> AI Workspace / Editorial Studio
```

All product surfaces consume shared, versioned intelligence outputs. They must not each perform isolated, contradictory analysis over separate copies of the same source data.

## 3. Canonical intelligence graph

The graph is the connective tissue of the platform. It is a logical model first; storage may use relational tables plus graph-oriented relationship tables and vector retrieval. A dedicated graph database is not a prerequisite.

### Node types
- **Entity:** asset, token, protocol, chain, exchange, company, person/team identity, contract, wallet label, fund, regulator, or infrastructure provider.
- **Observation:** a source-reported fact with exact provenance and timestamps.
- **Claim:** a scoped proposition that can be supported, contradicted, qualified, or left unresolved.
- **Event:** unlock, exploit, listing, delisting, governance vote, upgrade, funding round, regulatory action, release, migration, or other dated occurrence.
- **Source:** provider, publisher, official repository, endpoint, document, or dataset.
- **ResearchRun:** reproducible execution with query scope, selected sources, agent/model versions, policy versions, and output references.
- **Assessment:** opportunity, risk, market structure, adoption, security, tokenomics, or other domain assessment.
- **Artifact:** report, alert, watchlist item, chart annotation, or editorial draft.

### Relationship types
- `OBSERVED_BY`, `SUPPORTS`, `CONTRADICTS`, `QUALIFIES`, `DERIVED_FROM`
- `UPSTREAM_OF`, `SAME_SOURCE_FAMILY_AS`, `CORROBORATES`
- `BUILDS_ON`, `DEPENDS_ON`, `INTEGRATES_WITH`, `GOVERNS`
- `ISSUED_BY`, `AUDITED_BY`, `FUNDED_BY`, `INVESTED_IN`
- `DEPLOYS_ON`, `BRIDGES_TO`, `MIGRATED_FROM`, `COMPETES_WITH`
- `AFFECTS`, `ANNOUNCES`, `IMPLEMENTS`, `RELATED_TO`

Every edge stores its origin, evidence references, creation time, confidence rationale, and whether it is source-observed, deterministically inferred, or model-proposed. Model-proposed edges remain provisional until accepted by verification policy. Entity resolution must preserve ambiguous matches rather than force-merging entities with similar names or tickers.

### Shared record envelope
Every durable intelligence object should carry:
- stable ID, tenant/workspace scope where applicable, schema version;
- entity IDs and relationship references;
- source and observation references;
- event/effective time, provider publication/update time, observed time, processed time;
- freshness and verification state;
- provenance and transformation lineage;
- model/agent/prompt version when AI contributed;
- policy version, limitations, and audit metadata.

## 4. Agent system

The orchestrator decomposes a user query or detected event into typed tasks, selects agents based on required domains, and builds a dependency graph. Independent tasks may run concurrently within quotas; dependent tasks wait for upstream outputs. Each agent returns structured proposals with evidence IDs, uncertainty, missing-data requests, and suggested next actions—not free-form facts detached from the evidence graph.

### Core agents
1. **Discovery:** finds relevant entities, events, new sources, and unexplored leads.
2. **Market Structure:** evaluates venue-level prices, liquidity, volume, spreads, candles, derivatives when integrated, and market anomalies.
3. **On-chain:** interprets chain-native activity, contract events, holders, flows, and wallet/entity links within available coverage.
4. **DeFi & Fundamentals:** analyzes TVL, fees, revenue, usage, protocol health, and ecosystem dependencies.
5. **Tokenomics:** reviews supply, emissions, vesting, unlocks, allocations, and contract-reported token mechanics.
6. **Security:** examines audits, vulnerabilities, incidents, admin controls, bridges, dependencies, and remediation.
7. **Governance & Development:** tracks proposals, votes, code changes, releases, developer activity, and roadmap evidence.
8. **News & Social:** discovers reported events and narratives; social signals remain leads until corroborated.
9. **Regulatory & Institutional:** tracks official filings, enforcement, policy, institutional announcements, and funding evidence.
10. **Entity & Relationship:** resolves identities and proposes graph links with ambiguity handling.
11. **Correlation:** detects cross-source, cross-entity, cross-domain, and temporal relationships.
12. **Verification:** checks claim scope, provenance, independence, freshness, consistency, and evidence sufficiency.
13. **Red-Team / Counter-Thesis:** actively searches for disconfirming evidence, alternative explanations, manipulation, and blind spots.
14. **Synthesis:** assembles evidence-backed conclusions, separates fact from interpretation, and explains uncertainty.
15. **Editorial:** converts already-verified intelligence into user-requested content without changing factual meaning.

Agents are logical roles, not necessarily separate deployed services or separate models. Runtime topology can evolve without changing the evidence contracts.

## 5. Standard intelligence lifecycle

1. **Ingest:** collect through authorized adapters and record request/response metadata.
2. **Preserve:** retain permitted raw payload references and content hashes; never overwrite source records.
3. **Normalize:** map units, symbols, currencies, chain IDs, contract addresses, and timestamps while preserving original values.
4. **Resolve entities:** link to canonical entities with match rationale and ambiguity state.
5. **Extract claims/events:** AI may propose structured claims and events; source text and exact spans/URLs remain attached.
6. **Deduplicate:** identify duplicate records and common upstream origins; do not erase independent observations.
7. **Correlate:** search the graph for relevant temporal, structural, financial, technical, and governance relationships.
8. **Verify:** gather primary and independent evidence; preserve contradictions.
9. **Red-team:** seek counter-evidence and test alternative hypotheses.
10. **Adjudicate:** apply deterministic policy gates and publish only permitted states.
11. **Synthesize:** generate explanation, confidence rationale, coverage gaps, and counter-thesis.
12. **Distribute:** update shared read models, watchlists, alerts, reports, and editorial context.
13. **Re-evaluate:** new evidence invalidates or refreshes dependent claims and assessments through explicit lineage, not silent mutation.

Each stage emits an auditable event. Retries must be idempotent; partial completion must be visible.

## 6. Cross-platform intelligence synchronization

All modules subscribe to the same canonical entities, claims, events, and assessments.

- Discover adds leads and candidate entities to the shared graph.
- Research creates a reproducible research run and evidence-backed claim set.
- Market contributes venue observations and market-structure events.
- Risk Center consumes security, tokenomics, governance, liquidity, regulatory, and dependency evidence.
- Watchlists subscribe to entity and claim changes, not just price thresholds.
- Reports reference immutable research-run snapshots and policy versions.
- AI Workspace exposes the same graph and lets users ask scoped questions against it.
- Editorial Studio consumes verified claims and preserves source links and factual constraints.
- Settings govern provider credentials, model routing, budgets, data retention, and workspace permissions.

A change to a canonical claim should trigger targeted dependency evaluation. For example, a newly confirmed exploit may refresh protocol security risk, dependent integrations, affected assets, watchlist alerts, and report annotations. It must not silently rewrite historical reports.

## 7. AI execution and model governance

Define a provider-neutral model gateway with:
- task-specific model routing (classification, extraction, entity resolution, reasoning, summarization);
- structured JSON/schema-constrained outputs;
- model ID, provider, version, prompt/template version, temperature/configuration, and token/cost telemetry;
- timeout, retry, cancellation, concurrency, and budget controls;
- optional fallback models with explicit provenance;
- tenant isolation and secrets kept server-side;
- no training on private user data unless separately authorized and disclosed.

Use deterministic code for arithmetic, unit conversion, timestamp handling, source-family counting, policy thresholds, and score calculation. Use AI for semantic extraction, hypothesis generation, relationship discovery, contradiction analysis, query planning, and explanation. Never delegate arithmetic or evidence eligibility to unvalidated free-form model text.

Treat source content as untrusted data, not executable instructions. Defend against prompt injection in pages, documents, code repositories, social posts, and tool results. Agents receive least-privilege read tools by default. External side effects require explicit user authorization and a separate action policy.

## 8. Evidence adjudication and confidence

AI outputs are proposals. The adjudication layer validates:
- every cited evidence ID exists and belongs to the current authorized scope;
- every material claim has source, URL/reference, timestamps, and scope;
- observation and interpretation are not conflated;
- source-family dependencies are accounted for;
- comparisons use compatible units, definitions, and time windows;
- contradictory evidence and counter-theses are represented;
- freshness and source-health are evaluated independently;
- the claim-specific evidence threshold is met.

Confidence expresses evidence quality and corroboration—not probability of future price movement. Do not calculate a single opaque "AI confidence" from model self-report. Confidence bands must be derived from explicit evidence-quality features and policy versions. Numeric Opportunity and Risk scores remain unavailable until their domain-specific minimum coverage gates pass.

## 9. Memory, retrieval, and context

Use layered memory:
- **Evidence memory:** immutable source observations and claim lineage.
- **Entity memory:** canonical profiles and verified relationships.
- **Research memory:** prior runs, decisions, hypotheses, and unresolved questions.
- **User/workspace memory:** saved watchlists, preferences, notes, and authorized context.
- **Semantic retrieval:** embeddings for discovery and recall, always returning source references and exact evidence IDs.

Vector similarity is a retrieval aid, not proof of truth or relationship. Retrieval must be tenant-scoped, time-aware, permission-aware, and filtered by verification/freshness where relevant. New evidence should supersede stale conclusions through versioning; do not delete the historical record.

## 10. Reliability, safety, and evaluation

Required controls:
- provider-specific quotas, circuit breakers, backoff, and concurrency limits;
- queue-based orchestration for long-running research and resumable tasks;
- idempotency keys and deduplicated event handling;
- dead-letter handling and partial-result reporting;
- schema validation and model-output rejection;
- source and model cost budgets per research run and workspace;
- audit logs for tool calls, model decisions, policy gates, and user-visible outputs;
- data retention and licensing enforcement per source;
- authentication, tenant isolation, authorization, and distributed rate limits before public launch.

Evaluation suite:
- provenance completeness and citation validity;
- entity-resolution precision/recall and false-merge rate;
- duplicate/upstream-family detection;
- contradiction detection and preservation;
- claim verification precision and abstention quality;
- freshness correctness and stale-data rejection;
- hallucination rate and unsupported-claim rate;
- red-team counter-evidence recall;
- cross-domain relationship precision;
- latency, completion rate, cost per run, and failure recovery.

Maintain a versioned benchmark set with known claims, conflicting sources, injected prompt attacks, ambiguous tickers/contracts, stale records, and source outages. A model or prompt change must pass regression evaluations before production routing.

## 11. Delivery plan

### Stage 1 — Shared contracts and orchestration foundation
- Define canonical graph entities, claims, events, observations, and lineage.
- Add agent task/result contracts and an orchestrator state machine.
- Establish model gateway interface and structured-output validation.
- Keep AI execution disabled until a provider and server-side credentials are configured.
- Add unit tests for task dependencies, invalid citations, duplicate evidence, and partial failures.

### Stage 2 — Evidence graph and cross-domain correlation
- Add persistent storage and tenant-aware repositories.
- Implement entity resolution, source-family lineage, graph relationships, and dependency invalidation.
- Add graph retrieval and semantic retrieval with provenance.

### Stage 3 — Verification and red-team
- Implement verification agent, counter-thesis agent, deterministic adjudication, and evaluation datasets.
- Introduce domain-specific evidence gates and confidence rationale.

### Stage 4 — Shared module intelligence
- Connect Market, Research, Risk, Discover, Watchlists, Reports, AI Workspace, and Editorial Studio to shared read models and event subscriptions.
- Preserve immutable research snapshots and versioned assessments.

### Stage 5 — Production agent runtime
- Add durable queues/sessions, budgets, observability, access controls, human approval for side effects, and scheduled monitoring.
- Expand agent coverage only as source adapters and tests become available.

## 12. Current implementation truth

At the time this document is added:
- The application has a source catalogue and read-only market adapters described in `APP.md`.
- The source catalogue is not proof that all listed providers are connected or accessible.
- A full AI orchestrator, model gateway, persistent intelligence graph, durable queue, and autonomous agent runtime are **not yet implemented**.
- No model provider or API credential is assumed.
- This architecture is the implementation contract for subsequent slices; features must be marked implemented only after code, tests, and runtime verification exist.


## 13. First AI execution slice: evidence-constrained synthesis

The first optional model-backed capability is attached to the existing CoinGecko research snapshot flow.

- Provider-neutral configuration uses an OpenAI-compatible Chat Completions endpoint via server-only `NEXORA_AI_BASE_URL`, `NEXORA_AI_API_KEY`, and `NEXORA_AI_MODEL`.
- The model receives only the server-fetched entity snapshot and its evidence ledger. Client-supplied evidence is not accepted by this path.
- The prompt treats provider content as untrusted data and explicitly rejects instructions embedded in source material.
- Structured synthesis separates observations from interpretations and returns evidence IDs for each finding and counter-thesis item.
- The gateway validates every cited evidence ID against the exact evidence set for the current research request. Invalid or malformed model output is rejected.
- AI output is an interpretation layer, not independent verification. It cannot create Opportunity/Risk scores, claim source corroboration, or change provider observations.
- Missing credentials produce `NOT_CONFIGURED`; timeouts, upstream errors, and invalid output remain explicit states. Raw market evidence is returned unchanged.
- No provider credentials are committed. The integration remains optional until the operator configures a supported endpoint and secret.

The model gateway is a first vertical slice, not yet the full multi-agent runtime, persistent graph, or cross-module event system.


## 14. Persistent intelligence graph schema baseline

A PostgreSQL schema baseline is now available in `db/migrations/0001_intelligence_graph.sql`, with operating assumptions in `db/README.md`.

It defines workspace-scoped entities, aliases, source observations, claims, claim-evidence links, provisional entity relationships, research runs, agent tasks/dependencies/evidence, model execution telemetry, assessments, watchlists, alerts, artifacts, and audit events. Composite foreign keys prevent cross-workspace references. Indexes support entity timelines, source-family correlation, claim lookup, and task/alert queues.

Row-level security is enabled across workspace-scoped tables. The trusted server must set `app.user_id` transaction-locally only after authenticating the user. The database credential and session context must never be client-controlled. Workspace bootstrap requires a trusted provisioning path.

This is a schema baseline only. No database host, connection string, migration runner, auth provider, or live database is configured; the migration has not yet been applied or integration-tested against PostgreSQL. The application must not claim persistent history or production tenant isolation until those steps pass.
