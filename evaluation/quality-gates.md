# Evaluation & Quality Gates
Measure verified-alert precision, false positives, missed opportunities, time-to-detection, time-to-verification, source freshness/coverage, entity errors, duplicate rate, score stability and editorial errors.
Backtest with historical snapshots and no look-ahead bias. Include failed, delisted and inactive projects to reduce survivorship bias.
For each miss, classify source/query/entity/signal/freshness/tool/prioritization failure and assign corrective action.
Never claim predictive accuracy without reproducible out-of-sample evaluation.
Class coverage gate: the universe inventory was run with a timestamp, every class present is either scanned or its exclusion is stated, no instrument classed `other` was selected or silently dropped, and no candidate was judged by a gate from another asset class. See `evaluation/asset-class-gates.md`.
Release gate: schema validation, tests, safety controls, source/freshness metadata, reproducible scoring, documented limits and no committed secrets.
