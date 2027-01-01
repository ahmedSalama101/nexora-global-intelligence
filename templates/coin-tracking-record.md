# Coin Tracking Record

> One record per canonical asset identity. Append observations and thesis versions; do not overwrite prior history. Unknown fields remain Unknown; unavailable assessments remain Not Assessed.

## 1. Identity
- tracking_id:
- entity_id:
- canonical_name:
- ticker:
- chain:
- contract_or_native_asset_id:
- decimals:
- aliases_and_migrations:
- identity_status: VERIFIED | AMBIGUOUS | UNVERIFIED
- identity_sources:
- created_at_utc:
- record_version:

## 2. Tracking scope
- horizon:
- review_cadence:
- cadence_reason:
- configured_scheduler: VERIFIED | NOT_CONFIGURED | UNKNOWN
- alert_delivery_status:
- monitored_dimensions:
- excluded_dimensions_and_reasons:

## 3. Current baseline
| Metric | Value | Unit / basis | Venue / chain / pair | Timeframe | Observed at (UTC) | Retrieved at (UTC) | Source / tier | Freshness | Label |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |  |  |  |

## 4. Current thesis
- thesis_id:
- version:
- created_at_utc:
- horizon:
- direction: BULLISH | BEARISH | NEUTRAL
- mechanism:
- supporting_evidence:
- contradictory_evidence:
- base_case:
- bull_case:
- bear_case:
- confirmation_triggers:
- invalidation_conditions:
- fastest_wrong_condition:
- opportunity_assessment: score + drivers + confidence OR Not Assessed
- risk_assessment: score + drivers + confidence OR Not Assessed
- position_or_affiliation_disclosure:
- thesis_status: ACTIVE | STRESSED | INVALIDATED | EXPIRED

## 5. Observation history (append-only)
For each observation:
- observation_id:
- previous_observation_id:
- observed_at_utc:
- retrieved_at_utc:
- event_id_or_none:
- metric_deltas:
- new_verified_events:
- source_changes:
- coverage_gaps:
- update_classification:
- change_summary:
- confidence:
- next_check_at_utc:

## 6. Outcome record
- outcome_metric_preregistered:
- evaluation_horizon:
- final_observed_at_utc:
- outcome: CONFIRMED_WITHIN_SCOPE | PARTIALLY_CONFIRMED | INVALIDATED | INCONCLUSIVE | NOT_EVALUABLE
- sample_and_missingness:
- original_thesis_vs_outcome:
- false_positive_or_miss:
- postmortem_reference:
- limitations:

## 7. Provenance
- modules_used:
- tool_calls_and_status:
- sources:
- cache_status_and_freshness:
- unresolved_conflicts:
- generated_at_utc:
- human_owner:
