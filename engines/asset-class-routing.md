# Asset-Class Routing

**Purpose.** The trading universe is every instrument the venues list, not only crypto. This module
builds that universe from the venues' own metadata, assigns each instrument a class, and routes it to
the analysis method and the gates that class requires. No class inherits another class's checklist.

## 1. Why this module exists

The venues themselves classify their own listings. On 2027-01-02 Binance USD-M reported
`underlyingType` values `COIN`, `EQUITY`, `HK_EQUITY`, `KR_EQUITY`, `TW_EQUITY`, `CN_EQUITY`,
`COMMODITY`, `INDEX`, `FX` and `PREMARKET`, and OKX reported `instCategory` values `1`, `3` and `4`
for crypto, equities and commodities. A cycle that scans only `COIN` instruments leaves most of the
listed universe unread, and a cycle that applies crypto gates to a gold or S&P contract rejects a
sound setup for the wrong reason.

## 2. Build the universe (run this first, every cycle)

```
python3 providers/universe_inventory.py --json-out /tmp/universe.json
```

The script enumerates Binance spot, Binance USD-M, Binance COIN-M, OKX swap and OKX spot through the
hosts in `providers/registry.md`, classifies every instrument from venue metadata using
`providers/asset-class-map.json`, and prints counts per venue and per class. `--strict` exits non-zero
when an instrument cannot be classified. `--offline` replays the cached payloads so a cycle can be
reproduced. Full source notes: `providers/universe-registry.md`.

Reference run, 2027-01-02T11:55Z: 6,619 instruments listed, 4,086 tradeable, 0 unclassified.

| Class | Tradeable instruments | Distinct assets | Where |
| --- | --- | --- | --- |
| crypto | 3,261 | 768 | Binance spot, USD-M, COIN-M, OKX spot, OKX swap |
| tokenized_equity | 763 | 509 | Binance USD-M (255), OKX swap (260), OKX spot (248) |
| commodity | 23 | 13 | Binance USD-M (10), OKX swap (9), OKX spot (4) |
| index | 2 | 2 | Binance USD-M (crypto indices) |
| fx | 4 | 4 | Binance USD-M |
| premarket_equity | 3 | 3 | Binance USD-M (private companies) |

Counts are observations with a timestamp, not constants. Re-run the inventory and quote the new
numbers; never reuse these in a later cycle without re-running.

## 3. Class to method matrix

| Class | Method modules | Agents | Not applicable |
| --- | --- | --- | --- |
| crypto | `engines/onchain-intelligence.md`, `engines/tokenomics.md`, `engines/tokenomics-intelligence.md`, `engines/trading-setup.md` | on-chain, whale, derivatives, fundamental, technical | primary-market session and earnings calendar |
| tokenized_equity | `engines/tokenized-equity-analysis.md`, `engines/trading-setup.md` | fundamental, technical, derivatives, catalyst | tokenomics, unlocks, holder distribution, TVL |
| premarket_equity | `engines/tokenized-equity-analysis.md` section 7 | fundamental, catalyst, derivatives | everything that needs a listed share price |
| commodity | `engines/commodity-index-fx-analysis.md`, `engines/macro-regulatory.md` | catalyst/macro, technical, derivatives | tokenomics, on-chain, unlocks, holder distribution |
| index | `engines/commodity-index-fx-analysis.md` section 4 | macro, technical, derivatives | single-name fundamentals |
| fx | `engines/commodity-index-fx-analysis.md` section 5 | macro, technical, derivatives | supply schedules, earnings |
| other | none until classified | none | selection |

A class not listed here is a class that has no method. It goes to `other`, is named in the sweep log,
and is not selected. Never invent a method for an unclassified instrument and never default it to
crypto.

## 4. Routing rules

1. **Class comes from the venue, not from a ticker guess.** `underlyingType` and `instCategory` are
   the authority. A curated map is used only where a venue publishes no class, and the map entry
   cites its source.
2. **No gate substitution.** Crypto gates (unlock schedule, holder concentration, contract
   permissions, TVL) do not apply to a commodity, an index, an FX pair or a listed equity, and equity
   gates (earnings date, session status, corporate actions) do not apply to a token. Applying a gate
   from the wrong class is a process failure and is recorded as one. This rule exists because a live
   scan rejected two commodity contracts for failing a crypto-gate test that never applied to them.
3. **One universe, one selection.** The daily cycle ranks candidates from every class together, and
   the chosen instrument's numbers come from the exact contract that would be traded.
4. **Identity before analysis.** Tokenized tickers collide: on 2027-01-02 Binance listed `NVDAUSDT`
   (index 131.66) next to `NVDUSDT` (index 4.7459) and `NVDLUSDT`, three different instruments behind
   three similar names. Resolve the instrument, its multiplier and its underlying before any number
   is used.
5. **Crypto behaviour is preserved.** A cycle restricted to crypto still runs exactly as before; the
   inventory simply reports the other classes and the cycle states why it excluded them.

## 5. Cross-class comparison

Scores are per-class heuristics, so a raw Opportunity Score from one class is not comparable with
another. When candidates from different classes compete for the day's shortlist, compare:

- tradability: spread, depth, 24h quote volume, slippage for the intended size, funding cost;
- evidence quality and freshness for that class's required inputs;
- clarity of trigger, stop and invalidation, including session and gap risk;
- reward-to-risk computed from the contract's own price grid;
- whether the class's own mandatory gates all pass.

The cross-class ranking is therefore on tradability, evidence and plan quality, and it states each
candidate's class next to its score. Never present a single blended league table as if the classes
were measured on the same scale.

## 6. Output requirements added by this module

Every cycle and every scan adds to its sweep log:

- the inventory command's timestamp and the per-class counts it produced;
- which classes were scanned and which were not, with the reason;
- the class of each selected or rejected candidate;
- any instrument that landed in `other`, by name.

A scan that reports only crypto counts while the venues list 763 tradeable equity instruments is a
coverage gap, and it is labelled as one.
