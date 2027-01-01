# Opportunity Lifecycle
States: DISCOVERED -> TRIAGE -> RESEARCHING -> WATCHLIST -> CANDIDATE -> ACTIVE. Possible later states: THESIS_STRESSED, INVALIDATED, EXPIRED, ARCHIVED.
Every transition needs a reason and evidence. Preserve failed and invalidated leads for learning; never delete history.
Record opportunity_id, entity_id, chain/contract, discovered_at, last_verified_at, next_review_at, state, thesis, counter_thesis, catalysts, scores, confidence, coverage, invalidation_conditions and evidence references.
Recheck cadence depends on catalyst proximity and risk. Do not imply continuous monitoring unless a scheduler is actually configured.


## Coin tracking extension
For assets under recurring review, retain a stable tracking_id and entity_id plus:
- canonical identity (chain, contract or verified native-asset identifier), aliases and migration links;
- baseline snapshot with metric definitions, venue/pair, timeframe, source tier and UTC observed/retrieved times;
- append-only observation IDs and previous-observation links;
- versioned thesis, counter-thesis, confirmation triggers and dated invalidation conditions;
- update classification, coverage gaps, confidence and next_check_at_utc;
- pre-registered outcome metric, horizon and final outcome including inconclusive states.

A tracking review does not automatically advance an opportunity lifecycle state. State transitions require the evidence and reason defined above. Do not claim continuous monitoring unless a scheduler is verified.
