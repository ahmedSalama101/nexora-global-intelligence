# Universe Registry

**Purpose.** Record where the instrument universe comes from, which field on each venue classifies an
instrument, what the last run observed, and what the inventory cannot know. Companion to
`providers/registry.md`, which records the market-data providers.

**Last full run:** 2027-01-02T11:55Z from the skill's runtime environment.

## 1. Sources

| Venue key | Endpoint | Classifying field | Notes |
| --- | --- | --- | --- |
| `binance_spot` | `https://www.binance.com/api/v3/exchangeInfo` | none published | every pair is crypto; `PAXG` and `XAUT` are gold-backed tokens and are flagged `commodity_linked_token` |
| `binance_usdm` | `https://www.binance.com/fapi/v1/exchangeInfo` | `underlyingType`, `contractType`, `underlyingSubType` | the only venue in this set that publishes a full asset-class taxonomy |
| `binance_coinm` | `https://www.binance.com/dapi/v1/exchangeInfo` | `contractStatus`, no class field | every contract is crypto |
| `okx_swap` | `https://www.okx.com/api/v5/public/instruments?instType=SWAP` | `instCategory` | `1` crypto, `3` equity, `4` commodity |
| `okx_spot` | `https://www.okx.com/api/v5/public/instruments?instType=SPOT` | `instCategory` | `3` and `4` are also listed as spot |

Hosts are the ones recorded in `providers/registry.md`. Binance's canonical API hosts refuse service
for this location, so the provider's own website host is used, as the registry documents.

## 2. Binance `underlyingType` values observed

| Value | Meaning | Class in the inventory |
| --- | --- | --- |
| `COIN` | crypto | crypto |
| `EQUITY` | US-listed equity | tokenized_equity |
| `HK_EQUITY` | Hong Kong listed | tokenized_equity |
| `KR_EQUITY` | Korea listed | tokenized_equity |
| `TW_EQUITY` | Taiwan listed | tokenized_equity |
| `CN_EQUITY` | mainland China listed | tokenized_equity |
| `COMMODITY` | metal or energy benchmark | commodity |
| `INDEX` | an index; currently crypto indices only | index |
| `FX` | currency pair | fx |
| `PREMARKET` | private company, no listed session | premarket_equity |

`contractType` distinguishes `PERPETUAL` and `TRADIFI_PERPETUAL` for crypto and non-crypto contracts
respectively, and `CURRENT_QUARTER` or `NEXT_QUARTER` for dated futures. `underlyingSubType` carries
sector tags (`TradFi` for the non-crypto contracts, plus sector labels for crypto).

## 3. Reference run

6,619 instruments listed, 4,086 tradeable, 0 unclassified.

| Venue | crypto | tokenized_equity | commodity | index | fx | premarket_equity |
| --- | --- | --- | --- | --- | --- | --- |
| binance_spot | 3,776 listed / 1,389 trading | | | | | |
| binance_usdm | 706 / 563 | 256 / 255 | 10 / 10 | 3 / 2 | 4 / 4 | 4 / 3 |
| binance_coinm | 30 / 30 | | | | | |
| okx_swap | 302 / 302 | 260 / 260 | 9 / 9 | | | |
| okx_spot | 1,007 / 1,007 | 248 / 248 | 4 / 4 | | | |

Non-trading statuses observed, and they matter for a scan: 2,387 Binance spot pairs in `BREAK`, 145
Binance USD-M contracts in `SETTLING` (delisting), 1 in `PENDING_TRADING`. A cycle scans `TRADING`
and `live` only, and says how many instruments it excluded for status.

Commodities listed: `CL`, `BZ`, `NATGAS`, `COPPER`, `XAU`, `XAG`, `XPT`, `XPD` on Binance USD-M;
`CL`, `BZ`, `NG`, `H100`, `XAU`, `XAG`, `XPT`, `XPD`, `XCU` on OKX swap; `PAXG` and `XAUT` as gold
tokens on OKX spot. Indices: `BTCDOM` and `ALL` (crypto indices). FX: `EURUSD`, `GBPUSD`, `USDJPY`,
`USDBRL`. Private-company contracts: `OPENAI`, `ANTHROPIC`, `MOONSHOT`, `OURA`.

## 4. Identity notes that change an analysis

- **Similar tickers are different instruments.** `NVDAUSDT` (index 131.66) and `NVDUSDT` (index
  4.7459) both exist, alongside the leveraged `NVDLUSDT`. Resolve the contract specification before
  using any price.
- **Ticker conventions differ by venue.** OKX spot equity pairs carry an `X` prefix (`XAAPL-USDT`)
  while OKX swap pairs do not (`AAPL-USDT-SWAP`). The base asset is not the same string across venues.
- **Overlap between the two venues is partial.** Of the 255 tradeable Binance USD-M equity contracts,
  203 have an OKX swap counterpart, 53 are Binance only, and OKX lists 57 that Binance does not. A
  second venue is a cross-check, not a mirror.
- **Contracts quote outside the underlying's session.** Verified on `AAPLUSDT` and `NVDUSDT` 1h
  candles on 2027-01-02: continuous hourly candles with volume through US closed hours. Off-session
  prices are index-anchored and thin.

## 5. What the inventory cannot know

- **Primary-market prices.** No provider in `providers/registry.md` returns a verified real-time quote
  for a listed share, commodity benchmark or index level. The premium of a tokenized contract is
  therefore measured against the venue's own index price (`/fapi/v1/premiumIndex`), and that is
  stated wherever it is used. `stooq.com` returned no data for the tested path and the Yahoo endpoint
  returned HTTP 429 during this verification.
- **Corporate actions and earnings dates.** No feed is connected. These come from issuer filings and
  the venue's announcement page, or they are reported as unknown.
- **Index composition.** Binance publishes no composition for `BTCDOM` or `ALL` through the public
  API tested.
- **Delisting reasons.** `SETTLING` says a contract is closing, not why.

## 6. Maintenance

Re-run the inventory every cycle and quote that run's numbers. Re-verify the classifying fields when a
venue changes its schema, when a new `underlyingType` or `instCategory` value appears (the script
prints it as `other` and `--strict` fails the run), and at least monthly with the rest of the
registry.
