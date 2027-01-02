# Asset-Class Gates

Two layers of gates. **Shared gates** apply to every instrument in every class. **Class gates** apply
only to their own class. A candidate is qualified when the shared gates and its own class gates pass.
It is never qualified or rejected by a gate from another class.

## 1. Shared gates (all classes)

1. **Identity resolved.** Exact instrument, venue, symbol, reference asset, contract unit and
   settlement. Similar tickers distinguished. Ambiguity unresolved means no candidate.
2. **Dated catalyst or dated driver.** The reason the setup exists carries a source and a date. A
   narrative without a date is not a catalyst.
3. **Every number traceable.** Each price, rate, volume and fundamental carries its source, its
   timestamp and its basis. Numbers from different venues, sessions or timestamps are never mixed
   silently.
4. **Liquidity and tradability measured.** Spread, depth, 24h quote volume, slippage for the intended
   size, and funding cost where a derivative is involved.
5. **Counter-thesis written before scoring.** The strongest case against the setup, and what would
   make it wrong fastest.
6. **Opportunity and Risk scored separately**, or `Not Assessed` with the missing inputs named. Never
   netted.
7. **Trigger, stop, targets and invalidation computable** from verified data. If they cannot be
   computed, the status is WATCH or NO TRADE.
8. **Freshness stated** for every input, in its own class's freshness terms.
9. **Disclosure.** Held positions, sponsorship and conflicts stated next to the claim they affect.
10. **Coverage declared.** Which classes and venues were scanned, which were not, and why.

## 2. Class gates

### crypto
Unlock and emission schedule, circulating versus total versus max supply, holder concentration,
deployer and admin permissions, mint or freeze controls, liquidity ownership, bridge and oracle
dependencies, on-chain flow evidence, and the venue's funding and open-interest structure.

### tokenized_equity
Contract specification read, unit and multiplier resolved, primary session state and calendar known,
next earnings date known and outside the horizon or explicitly planned for, premium against the venue
index measured with liquidity, funding cost computed, corporate actions checked, and the absence of
shareholder rights stated. Method: `engines/tokenized-equity-analysis.md`.

### premarket_equity
All of the above plus: the index's publisher and mark method documented, settlement behaviour at a
listing event documented, and a stated confidence ceiling because a private mark is an estimate.
Abstain when the mark method is undocumented.

### commodity
Physical balance or inventory evidence with its publishing body and date, supply policy and
disruption status, curve or carry measured or declared unmeasured, macro transmission stated, and the
reference market's session and gap risk. Method: `engines/commodity-index-fx-analysis.md`.

### index
What the index references, composition and weights with a publication date, rebalance dates, and the
macro factors that move it. Crypto indices route to the crypto method with an index overlay.

### fx
Policy rate differential and expected path, central bank calendar, carry, intervention risk, quoting
convention, and the pair's liquid hours.

## 3. Gate substitution is a process failure

Applying a gate from the wrong class invalidates the decision, not the candidate. The live case that
produced this rule: two energy contracts were rejected in a scan for failing crypto-gate tests
(unlock schedule and holder distribution) that cannot exist for a cash-settled commodity. The
rejection was recorded as a process error, the candidates were re-run under commodity gates, and the
fix was to route by class before applying any gate.

When a substitution is found, record it in the cycle's misses and false positives with the gate name,
the class it belonged to, and the candidate it wrongly affected. Never silently drop the record.

## 4. Coverage gate

A cycle fails this gate, and says so, when:

- the universe inventory was not run, or was run without a timestamp;
- a class present in the inventory was not scanned and the exclusion is not stated;
- an instrument classified `other` was selected or silently dropped;
- the reported class counts disagree with the inventory output for the same run.

## 5. Cross-class selection gate

When the shortlist mixes classes, each candidate carries its class, its class-specific score basis,
and its tradability metrics. The ranking states that scores are per-class heuristics. A single blended
number across classes is not a valid selection basis.
