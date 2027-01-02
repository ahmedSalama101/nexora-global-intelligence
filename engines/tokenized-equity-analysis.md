# Tokenized Equity Analysis

**Purpose.** Analyse a tokenized equity contract, or a pre-IPO contract, on its own terms: a listed
company's fundamentals and calendar, quoted through a derivative that trades outside the underlying's
session. This is research and decision support only.

Applies to instruments the venue classifies as equity (`underlyingType` `EQUITY`, `HK_EQUITY`,
`KR_EQUITY`, `TW_EQUITY`, `CN_EQUITY`; OKX `instCategory` `3`). Private-company contracts
(`underlyingType` `PREMARKET`) use section 7.

## 1. Know exactly what the instrument is

Before any number: the underlying issuer, the listing venue and ticker, the contract's unit and
multiplier, the settlement asset, the venue's index source, and whether the contract confers any
economic right. Most tokenized equity contracts confer none: no share, no vote, no dividend unless the
issuer structure says so, no redemption unless a named party offers it. Say which of these applies and
cite the venue's own contract specification.

Record the identity risk explicitly. Similar tickers are different instruments, and a leveraged ETF
(`NVDL`) or a differently scaled token (`NVD` next to `NVDA`) is not the share it resembles. When two
tickers could be confused, state both with their venue index prices and proceed only after the
contract specification resolves which is which.

## 2. Session and clock

- State the primary session and its hours in the exchange's local time and in UTC, plus the current
  session state: pre-market, open, after-hours, closed, or holiday.
- The contract quotes continuously, so off-session prints are thin, index-anchored and prone to
  gaps. Never treat an off-session move as discovery, and never place a structural level on it
  without labelling it.
- Gap risk at the primary open is a real risk to any stop set outside the session. A stop that sits
  inside the opening gap is not a stop.
- Holidays and half-days of the primary market are part of the calendar, not an afterthought.

## 3. Fundamentals

Required, each with a dated source: revenue and growth, margins, EPS and guidance, the last filing,
the next earnings date, the sector read-through, and any pending corporate action (split, merger,
spin, index change, offering). Filings are the primary tier: SEC EDGAR for US issuers, HKEX for Hong
Kong, DART for Korea, MOPS for Taiwan, SSE/SZSE disclosure for mainland China. Company investor
relations pages and the earnings call transcript are Tier 1 or Tier 2 depending on who published them.

Valuation is comparative: price to earnings, forward earnings, EV to sales, against named peers and
against the company's own history. Every multiple states the price it used and the timestamp of that
price.

## 4. Premium, basis and funding

The contract price is not the share price. Measure and report:

- last contract price against the venue's index price, in basis points, with both timestamps;
- the mark price against the index;
- the funding rate and its sign, and the daily cost at the intended size;
- open interest and 24h quote volume, so the premium is read next to the liquidity that produces it.

A premium without liquidity is a data artifact. A premium with funding against it is a crowding
signal. Neither is a trade on its own.

## 5. Contract liquidity and tradability

24h quote volume, current spread, top-of-book depth, slippage for the intended size, open interest,
tick size, minimum notional and the contract multiplier. State the venue and the exact symbol. If
depth cannot be measured, the instrument is not tradable for that size and the plan says so.

## 6. Catalysts

Dated and sourced: earnings and guidance, product and regulatory events for the issuer, macro prints
that move the whole complex (policy rate decisions, inflation prints, index rebalances), lockup
expiries for pre-IPO structures, and any venue action (new listing, delisting notice, margin change).
A catalyst without a date and a source is a narrative, not a catalyst.

## 7. Pre-IPO and private-company contracts

These track a private company through a venue index with no public float to price against. Additional
requirements: what the index references, who publishes it, how it is marked and how often; what
happens at a listing event; whether the contract can be settled or only closed; and a stated
confidence ceiling, because a private mark is an estimate, not a traded price. Abstain when the mark
method is undocumented.

## 8. Trade-plan requirements specific to this class

In addition to the plan requirements in `engines/trading-setup.md`:

1. Entry zone is expressed with the session state in which it may fill, and whether it survives a gap.
2. The stop states whether it is close-based on the contract or tied to the underlying's session.
3. Targets are anchored to structure built during the primary session, not to off-session noise.
4. R:R includes funding cost over the intended holding period and the wider spread outside the session.
5. Invalidation includes the underlying's calendar: an earnings date inside the horizon changes the
   plan, and a scheduled market closure changes what a stop can do.
6. The premium is part of the plan: entering at a rich premium needs the premium to normalise, and
   that is a separate, stated bet.

## 9. Abstention

Abstain, and say so, when: the underlying's session state or calendar is unknown; the earnings date is
unknown and inside the horizon; the contract specification is unavailable; the venue index source is
undocumented; premium and liquidity cannot both be measured; or the identity of the instrument cannot
be resolved against a similar ticker.

## 10. Coverage limits to declare

State which of these the cycle could not reach: a primary-market real-time quote provider, a corporate
action feed, a short-interest feed, a filing API. Where no provider in `providers/registry.md` covers a
required input, the output names the gap and lowers confidence rather than substituting a number.
