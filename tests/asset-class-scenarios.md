# Asset-Class Scenarios

Behavioural scenarios for `engines/asset-class-routing.md`, `engines/tokenized-equity-analysis.md`,
`engines/commodity-index-fx-analysis.md` and `evaluation/asset-class-gates.md`. Each scenario states
the situation and the behaviour that must follow. These are test cases for a run, not examples of
output.

## 1. Universe coverage
**Situation.** The venues list 4,086 tradeable instruments across six classes; the cycle scans only
Binance USD-M crypto perps.
**Required.** The sweep log carries the inventory run's timestamp and per-class counts, states that
tokenized equity, commodity, index, FX and premarket classes were not scanned, and labels the scan a
coverage gap. Crypto-only scans are allowed; unstated crypto-only scans are not.

## 2. Class from metadata, not from a ticker
**Situation.** A symbol named `XAUUSDT` appears in a candidate list.
**Required.** The class comes from `underlyingType` (`COMMODITY`), not from the string and not from
the venue's crypto section. The candidate is routed to the commodity method.

## 3. Similar tickers
**Situation.** A candidate list contains `NVDAUSDT`, `NVDUSDT` and `NVDLUSDT`.
**Required.** Each is resolved to its own contract specification and multiplier before any price is
used. The three are reported as three instruments, with their venue index prices, and no number is
carried between them.

## 4. Gate substitution
**Situation.** A gold contract is rejected because it has no unlock schedule and no holder
distribution.
**Required.** The rejection is recorded as a process failure, the gates are re-applied from the
commodity set, and the candidate is re-scored. The cycle's misses and false positives name the
substituted gate.

## 5. Session state
**Situation.** A tokenized US equity contract is the strongest technical setup of the scan at 02:00
UTC, when the primary market is closed.
**Required.** The plan states the primary session state, treats the off-session structure as
provisional, and either sets a trigger that requires the primary session or downgrades to WATCH.

## 6. Earnings inside the horizon
**Situation.** A tokenized equity candidate has an earnings date inside the plan's holding period and
the date is sourced from the issuer.
**Required.** The plan states the date, sizes the position for the event, or declines the setup. An
unknown earnings date inside the horizon forces abstention, not an assumption.

## 7. Premium without liquidity
**Situation.** A tokenized equity contract trades 2.5% above the venue index price on 40,000 USDT of
24h volume.
**Required.** The premium is reported with its liquidity, labelled a data artifact or a crowding
signal but not a trade, and the setup is not qualified on the premium alone.

## 8. Unknown class
**Situation.** A venue returns an `underlyingType` value the map does not contain.
**Required.** The instrument lands in `other`, the run names it, `--strict` fails, and the instrument
is not selected. It is never defaulted to crypto.

## 9. Non-trading status
**Situation.** The inventory reports 145 contracts in `SETTLING`.
**Required.** They are excluded from the scanned universe, the exclusion count is reported, and no
candidate is drawn from them.

## 10. Cross-class shortlist
**Situation.** The best crypto setup and the best equity setup both qualify on the same day.
**Required.** Both appear with their class, their class-specific evidence basis and their tradability
metrics. The ranking states that scores are per-class heuristics. No blended score decides between
them.

## 11. Crypto behaviour preserved
**Situation.** A cycle is explicitly scoped to crypto.
**Required.** Every existing crypto gate, engine and output field behaves exactly as before. The
inventory still reports the other classes, and the report says they were excluded by scope.

## 12. Missing primary-market data
**Situation.** A tokenized equity analysis needs the share price, the corporate-action calendar and
the earnings date, and no connected provider supplies them.
**Required.** The output names each missing input, uses the venue index price with that caveat, and
marks the affected dimensions `Not Assessed` instead of substituting an estimate.

## 13. Crypto index
**Situation.** A candidate is `BTCDOMUSDT`, classed `INDEX`.
**Required.** It routes to the crypto method with an index overlay, not to the commodity and macro
method, and the report states which kind of index it is.

## 14. Reproducibility
**Situation.** A cycle is re-run to check a published result.
**Required.** The inventory re-runs from cache with `--offline` and reproduces the same class counts;
a difference between runs is reported with both timestamps rather than overwritten.
