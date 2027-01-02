# Commodity, Index and FX Analysis

**Purpose.** Analyse commodity, index and FX contracts listed on a trading venue through the drivers
that actually move them: supply, inventories, curves, macro and the underlying market's own clock.
Tokenomics, unlocks, holder distribution and on-chain supply are not inputs here and must not be used
as gates.

Applies to instruments the venue classifies as `COMMODITY`, `INDEX` or `FX` (OKX `instCategory` `4`
for commodities).

## 1. What the instrument is

State the reference asset, the settlement asset, whether settlement is cash or physical (for these
venue perps it is cash), the contract unit, the funding mechanism, and the venue's index source for
the reference price. A commodity perp is a cash-settled derivative on a benchmark, not a claim on a
barrel or a bar.

Two different things can share the `INDEX` label. A crypto index such as a dominance or
broad-market index is a crypto instrument whose drivers are crypto flows, and it belongs to the crypto
method with an index overlay. An equity or volatility index belongs to this module. Classify by what
the index references, and say which one it is.

## 2. Commodity drivers

- **Physical balance:** current inventories and their change, with the publishing body and date
  (for example the weekly US petroleum inventory report, or exchange warehouse stocks).
- **Supply policy:** production quotas, export policy, sanctions, mine or well disruption.
- **Curve and carry:** contango or backwardation, front versus deferred, and what the shape implies
  about scarcity and the cost of holding. Where the venue exposes no curve, say the curve is
  unmeasured instead of inferring it from a single price.
- **Macro transmission:** real yields, the dollar, growth expectations, and the seasonality of the
  specific commodity.
- **Substitutes and demand:** the industrial demand channel and its published indicators.

## 3. Index drivers

Composition and weights with their publication date, rebalance dates and method, the largest
constituents' contribution, the macro factors that move the complex, and any futures basis if the
venue publishes one. Do not analyse an index with single-name earnings logic, and do not treat index
level change as a company event.

## 4. FX drivers

Policy rate differentials and their expected path, central bank calendars, the carry of holding the
position, intervention risk, and the session structure of the currency pair (which hours are liquid,
which are thin). State the quotation convention explicitly, because a pair's direction is a
convention and not an opinion.

## 5. Contract mechanics and clock

- Trading hours of the reference market versus the contract's own quoting hours, and the session state
  at the time of analysis.
- Funding rate, its sign and the daily cost at the intended size.
- Gap risk around scheduled releases, and around the reference market's open and close.
- Open interest, 24h quote volume, spread and slippage for the intended size.
- Roll or expiry behaviour if the contract is dated.

## 6. What must not be applied

These are crypto gates and are inapplicable here: token unlock schedule, vesting, emission,
circulating versus total supply of a token, holder concentration, deployer permissions, mint authority,
TVL, on-chain flows, bridge exposure. A commodity or index candidate that fails only one of these has
not failed anything, and recording it as a rejection is a process error.

The reverse also holds: an equity gate such as an earnings date does not apply to a barrel of oil, and
a token's governance gate does not apply to an FX pair.

## 7. Required inputs and honest gaps

The minimum for a qualified plan: reference price with timestamp and source, the reference market's
session state, the driver evidence with dates, funding and liquidity, and a structural level that can
carry a stop. Where the venue publishes no inventory, curve or index-composition data, and no provider
in `providers/registry.md` covers it, the output names the missing input and caps confidence. A
commodity thesis built on price alone is a technical setup, and it is labelled as one rather than
dressed as a fundamental view.

## 8. Trade-plan requirements specific to this class

1. Bias, horizon and timeframe as usual, with the reference market's session stated.
2. Entry zone tied to structure in the contract's own price grid, with the session in which it can fill.
3. Stop with the gap risk of the next scheduled release or session open stated.
4. Targets from structure and from the driver evidence, not from a round number.
5. R:R including funding over the horizon and the spread in the session the plan expects to trade.
6. Invalidation: the driver evidence turning, the curve normalising, a policy decision, or a session
   condition that removes tradability.
7. Counter-scenario: the strongest case that the driver is already priced or reversing.

## 9. Abstention

Abstain when the reference market's session state is unknown, the driver evidence is undated, the
contract's funding or settlement mechanics are undocumented, liquidity cannot be measured for the
intended size, or the only support for the thesis is a price chart with no driver. A commodity setup
with no supply or macro evidence is a technical setup and must be presented as such.
