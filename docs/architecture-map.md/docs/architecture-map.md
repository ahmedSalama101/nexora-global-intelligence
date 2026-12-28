# NEXORA Architecture Map

**Version:** 2.0.0  
**Last Updated:** 2026-12-28  
**Status:** Active Development

This document maps all modules in the NEXORA Global Intelligence System, showing their relationships, responsibilities, and current implementation status.

---

## System Overview

NEXORA is a platform-independent, evidence-driven, multi-agent crypto intelligence system. It discovers emerging opportunities, tracks material changes, evaluates risks independently, and produces concise research and editorial outputs.

**Core Principles:**
1. Evidence before narrative
2. Opportunity and risk are separate scores
3. Counter-thesis by default
4. Freshness matters; reposts are not new events
5. Separate facts, estimates, interpretations, rumors, and unknowns
6. Read-only by default; never request secrets or sign transactions
7. Human accountability for financial decisions

---

## Entry Points

| File | Purpose | Status |
|------|---------|--------|
| [SKILL.md](../SKILL.md) | Agent operating contract; activation triggers; workflow; safety boundaries | ✅ Active |
| [README.md](../README.md) | Project overview; capabilities; installation; quick start | ✅ Active |
| [CHANGELOG.md](../CHANGELOG.md) | Version history and release notes | ✅ Active |
| [LICENSE](../LICENSE) | MIT License | ✅ Active |

---

## Core Standards

These documents define the fundamental operating rules for all NEXORA agents and engines.

| File | Purpose | Status |
|------|---------|--------|
| [core/evidence-standard.md](../core/evidence-standard.md) | Source tiers; timestamp model; confidence calibration; claim labeling | ✅ Active |
| [core/scoring-model.md](../core/scoring-model.md) | Opportunity/risk dimensions; thresholds; invalidation; abstention | ✅ Active |
| [core/opportunity-lifecycle.md](../core/opportunity-lifecycle.md) | Lifecycle states; transitions; archival rules | ✅ Active |

**Key Standards:**
- All material claims require traceable evidence with timestamps and source reliability
- Opportunity Score and Risk Score remain independent; never net them
- Counter-thesis is mandatory for all assessments
- Facts, estimates, interpretations, rumors, and unknowns must be labeled distinctly

---

## Agents

Specialist agents handle specific intelligence domains. Each agent has defined inputs, outputs, and handoffs.

| File | Purpose | Status |
|------|---------|--------|
| [agents/orchestrator.md](../agents/orchestrator.md) | Scope, decomposition, assignment, conflict resolution, synthesis | ✅ Active |
| [agents/discovery-agent.md](../agents/discovery-agent.md) | Source discovery; entity identification; event detection | ✅ Active |
| [agents/verification-agent.md](../agents/verification-agent.md) | Independent verification; corroboration; source grading | ✅ Active |

**Agent Workflow:**
1. Orchestrator parses request and assigns tasks
2. Discovery agent identifies relevant sources and entities
3. Verification agent independently corroborates material claims
4. Orchestrator resolves conflicts and synthesizes findings

---

## Engines

Engines perform domain-specific analysis across the crypto ecosystem.

### Active Engines

| File | Purpose | Status |
|------|---------|--------|
| [engines/global-discovery.md](../engines/global-discovery.md) | Network-wide opportunity and risk detection | ✅ Active |
| [engines/discovery.md](../engines/discovery.md) | Discovery procedures and filters | ✅ Active |
| [engines/onchain-intelligence.md](../engines/onchain-intelligence.md) | Wallets, flows, liquidity, TVL, protocol usage | ✅ Active |
| [engines/tokenomics-intelligence.md](../engines/tokenomics-intelligence.md) | Supply, unlocks, emissions, float, value capture | ✅ Active |
| [engines/tokenomics.md](../engines/tokenomics.md) | Tokenomics analysis framework | ✅ Active |
| [engines/security-threat-intelligence.md](../engines/security-threat-intelligence.md) | Exploits, vulnerabilities, incidents, actor tracking | ✅ Active |

### Engines Requiring Attention

The following engines exist as **directories** instead of files, indicating incomplete or broken implementation:

| Directory | Expected File | Issue |
|-----------|---------------|-------|
| [engines/catalyst-scenario.md/](../engines/catalyst-scenario.md/) | catalyst-scenario.md | **Broken** - Directory contains nested file |
| [engines/macro-regulatory.md/](../engines/macro-regulatory.md/) | macro-regulatory.md | **Broken** - Directory contains nested file |
| [engines/quantitative-research.md/](../engines/quantitative-research.md/) | quantitative-research.md | **Broken** - Directory contains nested file |

**Action Required:** These directories need to be flattened; the nested files should be moved to the correct location.

### Missing Engines (Planned)

The following engines are identified as gaps and require implementation:

- **derivatives-positioning.md** - Futures, options, funding rates, open interest
- **airdrop-incentive-integrity.md** - Airdrop farming, sybil detection, incentive abuse
- **sentiment-social.md** - Social signals, community health, narrative tracking
- **governance-intelligence.md** - Proposals, voting, DAO activity, governance attacks
- **funding-ecosystem.md** - VC funding, partnerships, ecosystem growth
- **portfolio-monitoring.md** - Watchlist tracking, alert conditions (analysis only)
- **ecosystem-due-diligence.md** - Project assessment framework

---

## Workflows

Repeatable processes that orchestrate multiple agents and engines.

| File | Purpose | Status |
|------|---------|--------|
| [workflows/discovery-cycle.md](../workflows/discovery-cycle.md) | End-to-end discovery process | ✅ Active |

**Missing Workflows (Planned):**
- breaking-update.md - Rapid response to material events
- deep-research.md - Comprehensive project/opportunity investigation
- opportunity-assessment.md - Structured evaluation process
- risk-incident.md - Security/risk event handling
- project-diligence.md - Due diligence framework
- token-unlock-monitoring.md - Unlock calendar and impact analysis
- editorial-publication.md - Output generation and quality gates
- missed-opportunity-postmortem.md - Missed signal analysis
- daily-brief.md - Daily intelligence summary
- weekly-brief.md - Weekly ecosystem summary

---

## Editorial

Output standards and content guidelines.

| File | Purpose | Status |
|------|---------|--------|
| [editorial/output-standard.md](../editorial/output-standard.md) | Content structure; formatting; fact parity | ✅ Active |

**Missing Editorial Docs (Planned):**
- short-form-guide.md - Concise social/media output
- arabic-english-parity.md - Bilingual fact consistency
- platform-compliance.md - Platform-specific policies
- visual-brief.md - Chart/image guidelines
- content-quality-rubric.md - Quality scoring

---

## Evaluation

Quality gates and continuous improvement.

| File | Purpose | Status |
|------|---------|--------|
| [evaluation/quality-gates.md](../evaluation/quality-gates.md) | Factuality, source quality, freshness, calibration | ✅ Active |

**Missing Evaluation Docs (Planned):**
- backtesting-protocol.md - Historical validation framework
- calibration.md - Confidence accuracy tracking
- regression-tests.md - Automated quality checks

---

## Security

Operational security and threat handling.

| File | Purpose | Status |
|------|---------|--------|
| [security/operational-security.md](../security/operational-security.md) | Data handling; tool permissions; audit logs | ✅ Active |

**Missing Security Docs (Planned):**
- threat-model.md - Adversary analysis
- prompt-injection-handling.md - Untrusted data protection
- incident-handling.md - Security event response

---

## Templates

Reusable output structures.

| File | Purpose | Status |
|------|---------|--------|
| [templates/opportunity-dossier.md](../templates/opportunity-dossier.md) | Structured opportunity assessment | ✅ Active |

**Missing Templates (Planned):**
- claim-template.md - Standardized claim recording
- event-template.md - Event documentation
- agent-message-template.md - Inter-agent communication
- evaluation-run-template.md - Quality assessment record

---

## Schemas (Planned)

Machine-readable data structures for interoperability.

- **claim-schema.md** - Claim structure; evidence; confidence
- **event-schema.md** - Event identity; timestamp; deduplication
- **opportunity-schema.md** - Opportunity record; scores; lifecycle
- **agent-message-schema.md** - Agent handoff format

---

## Config (Planned)

Default settings and optional integrations.

- **defaults.md** - Baseline configuration
- **degraded-mode.md** - Fallback when APIs unavailable
- **rate-limits.md** - Cost and frequency budgets

---

## Tests

Validation scenarios and regression checks.

| File | Purpose | Status |
|------|---------|--------|
| [tests/validation-scenarios.md](../tests/validation-scenarios.md) | Event reporting validation | ✅ Active |

**Missing Tests (Planned):**
- edge-cases.md - Boundary conditions
- failure-modes.md - Error handling scenarios

---

## Dependency Graph

```
SKILL.md (entry point)
  ↓
README.md (overview)
  ↓
Orchestrator Agent
  ↓
Discovery Agent → Discovery Engine → Global Discovery Engine
  ↓
Verification Agent → Evidence Standard
  ↓
Specialist Agents (planned)
  ├→ On-chain Agent → On-chain Intelligence Engine
  ├→ Tokenomics Agent → Tokenomics Engine
  ├→ Security Agent → Security Threat Intelligence Engine
  ├→ Research Agent → Deep Research Workflow
  └→ Editorial Agent → Editorial Standards
  ↓
Workflows
  ├→ Discovery Cycle
  ├→ Deep Research (planned)
  └→ Opportunity Assessment (planned)
  ↓
Evaluation Gates
  ↓
Output (editorial, research, alerts)
```

---

## Current Status Summary

**Active Modules:** 15 files across 9 directories  
**Broken Modules:** 3 directories with nested files (catalyst-scenario, macro-regulatory, quantitative-research)  
**Missing Modules:** 25+ planned files across all categories  

**Critical Issues:**
1. Three engine directories are malformed and need flattening
2. Massive gaps in agents, engines, workflows, and evaluation
3. No machine-readable schemas or config defaults
4. No automated regression tests

**Immediate Priorities:**
1. Fix broken engine directories
2. Create missing agent contracts (research, on-chain, tokenomics, security, counter-thesis, scoring, editorial)
3. Create missing engines (derivatives, airdrop, sentiment, governance, funding, portfolio, due diligence)
4. Create missing workflows (breaking-update, deep-research, opportunity-assessment, risk-incident)
5. Create schemas and config defaults
6. Update README and SKILL.md to reflect final structure

---

## Contributing

When adding new modules:
1. Update this architecture map
2. Follow naming conventions (kebab-case, .md extension)
3. Ensure no duplicate/overlapping files
4. Cross-link related modules
5. Update CHANGELOG.md

---

**Maintainer:** ahmedSalama101  
**License:** MIT (see LICENSE)  
**Repository:** https://github.com/ahmedSalama101/nexora-global-intelligence
