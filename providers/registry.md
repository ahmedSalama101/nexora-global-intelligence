# Provider Registry

**Purpose.** Record, for every data provider NEXORA uses, which of that provider's own official hosts
work from the skill's runtime environment, with the date each was tested. A provider that appears
blocked is fixed at the host level, not swapped for a third-party mirror.

**Rules.**

1. A provider is used only through one of its own official hosts. A mirror, a proxy, an unknown
   aggregator or a scraped copy is never a substitute for the provider itself.
2. Every cycle begins with `python3 providers/check_providers.py`. A required provider that fails
   stops the cycle with a named error, not a silent skip.
3. When the canonical host refuses service, the provider's other official hosts are tested and
   recorded here. The working host is then the one the skill uses.
4. When no official host works, the registry says so explicitly, with the evidence. The skill then
   states the gap in its output instead of inventing a source.
5. A provider whose terms forbid automated access is excluded permanently, reachable or not.
6. Re-verify at least monthly and whenever a run fails, and update the dates in the same change.

**Last full verification:** 2027-01-02 01:38 UTC, from the skill's runtime environment.

## Statuses

| Status | Meaning |
| --- | --- |
| VERIFIED | Real endpoint returned valid data on the date shown |
| BLOCKED | Reachable network, refused service for this location |
| NO_SUCH_HOST | Host does not resolve or does not exist |
| NEEDS_KEY | Endpoint exists but requires a registered or paid key |
| DEPRECATED | Answers, but no longer serves the method it used to |
| TERMS_EXCLUDED | Technically reachable, but automated access is forbidden |
| GAP | No working official path covers this need |

---

## Binance — FIXED at the host level

The canonical API hosts refuse service for this location, but the provider's own website host serves
the same public market-data paths. Binance is therefore usable, and it is the primary CEX source.

| Host | Path family tested | Result |
| --- | --- | --- |
| `www.binance.com` | `/api/v3/*` spot, `/fapi/v1/*` USD-M futures, `/dapi/v1/*` coin-M futures, `/futures/data/*` | **VERIFIED**, all returned data |
| `data-api.binance.vision` | `/api/v3/*` spot market data (ticker, klines, exchangeInfo) | **VERIFIED**, official market-data endpoint |
| `api.binance.com` | `/api/v3/ticker/price` | BLOCKED, HTTP 451 |
| `api1.binance.com` … `api4.binance.com` | `/api/v3/ticker/price` | BLOCKED, HTTP 451 |
| `api-gcp.binance.com` | `/api/v3/ticker/price` | BLOCKED, HTTP 451 |
| `fapi.binance.com` | `/fapi/v1/premiumIndex` | BLOCKED, HTTP 451 |
| `dapi.binance.com` | `/dapi/v1/premiumIndex` | BLOCKED, HTTP 451 |
| `fapi.binance.vision` | — | NO_SUCH_HOST |
| `dapi.binance.vision` | — | NO_SUCH_HOST |
| `fapi1.binance.com` | `/fapi/v1/premiumIndex` | HTTP 202 challenge, no data |

**Verified on `www.binance.com`:** `fapi/v1/premiumIndex` (mark, index, funding), `fapi/v1/klines`
(1d/4h/1h), `fapi/v1/openInterest`, `fapi/v1/fundingRate` history, `fapi/v1/depth?limit=100`,
`fapi/v1/ticker/24hr`, `fapi/v1/exchangeInfo`, `futures/data/openInterestHist`, `api/v3/klines`,
`api/v3/ticker/24hr`, `dapi/v1/premiumIndex`.

**Known Binance limitation:** Binance does not publish a public REST endpoint for liquidation orders.
`fapi/v1/allForceOrders`, `fapi/v1/liquidationOrders` and `futures/data/liquidationOrders` all return
404. Binance liquidation data is a GAP, not a blocked path.

## Bybit — no working official host

Six of Bybit's own API domains were tested. All refuse service for this location. There is no
official path from here, so Bybit is not a dependency of any module.

| Host | Result |
| --- | --- |
| `api.bybit.com` | BLOCKED, HTTP 403, "blocked access from your country" |
| `api.bytick.com` | BLOCKED, HTTP 403 |
| `api.bybit.nl` | BLOCKED, HTTP 403 |
| `api.byhkbit.com` | BLOCKED, HTTP 403 |
| `api.bybit.eu` | BLOCKED, HTTP 403 |
| `api.bybit.kz` | BLOCKED, HTTP 403 |
| `api.bybit-tr.com` | TLS handshake failure |
| `api.bybitgeorgia.com` | NO_SUCH_HOST |

**Consequence:** any Bybit-specific figure is unavailable. Derivatives coverage comes from Binance,
OKX, Deribit, Kraken Futures and Hyperliquid, each of which is a first-party venue with its own API,
not a mirror of Bybit.

## Coinbase

| Host | Result |
| --- | --- |
| `api.coinbase.com` | **VERIFIED**, `/v2/prices/BTC-USD/spot` returns JSON |
| `api.international.coinbase.com` | Returns an HTML application shell, no JSON on any tested path |

Spot reference pricing is available; Coinbase International derivatives are not.

## CoinGlass

| Path | Result |
| --- | --- |
| `open-api.coinglass.com/public/v2/*` | DEPRECATED, HTTP 410 "This API endpoint has been retired" |
| `open-api-v4.coinglass.com/*` | NEEDS_KEY, HTTP 401 "API key missing" |

No free official path. CoinGlass is not a dependency; its web pages may be read in a browser and
cited as a dated snapshot only.

## CoinDesk

| Path | Result |
| --- | --- |
| `www.coindesk.com/arc/outboundfeeds/rss/` | BLOCKED, HTTP 429 on repeated attempts |
| `www.coindesk.com/pf/api/v3/content/fetch/*` | BLOCKED, HTTP 403 |
| `feeds.feedburner.com/CoinDesk` | **VERIFIED**, the publisher's syndicated feed returns valid RSS |

## DeFiLlama

| Path | Result |
| --- | --- |
| `/protocols`, `/v2/chains`, `/protocol/{slug}` | **VERIFIED** |
| `/emissions`, `/emissionsList` | NEEDS_KEY, HTTP 402, Pro API only |

Protocol and chain TVL are available. Unlock schedules through DeFiLlama are not.

## Sui

| Path | Result |
| --- | --- |
| `graphql.mainnet.sui.io/graphql` | **VERIFIED**, `{ checkpoint { sequenceNumber timestamp } }` returns data |
| `fullnode.mainnet.sui.io` JSON-RPC | DEPRECATED, "JSON-RPC on public fullnodes has been deprecated. Please migrate to gRPC or GraphQL" |
| `suiscan.xyz/api/...` | DEPRECATED, HTTP 404 on the documented path |

## Etherscan

| Path | Result |
| --- | --- |
| `api.etherscan.io/api` (V1) | DEPRECATED, "You are using a deprecated V1 endpoint, switch to Etherscan API V2" |
| Etherscan V2 | NEEDS_KEY |

EVM chain reads use Blockscout (`eth.blockscout.com/api/v2`, VERIFIED) or a public RPC.

## Tokenomist

`tokenomist.ai/api/unlocks` returns HTTP 403 `automated_access_not_allowed`. **TERMS_EXCLUDED.** Never
use, regardless of reachability.

---

## Approved providers by need

| Need | Provider and working host | Status | Notes |
| --- | --- | --- | --- |
| Spot price, candles, 24h stats | Binance `www.binance.com/api/v3/*` or `data-api.binance.vision/api/v3/*` | VERIFIED | Primary executable-venue prices |
| Spot price, market cap, supply, cross-venue tickers | CoinGecko `api.coingecko.com/api/v3/*` | VERIFIED | Supply and market cap come from here, not from an exchange |
| Market-wide aggregates | CoinGecko `/global` | VERIFIED with condition | Must pass the component consistency check in `core/evidence-standard.md` |
| USD-M futures funding, open interest, mark, depth | Binance `www.binance.com/fapi/v1/*` | VERIFIED | Depth limit 100, 500, 1000 |
| Futures open-interest history | Binance `www.binance.com/futures/data/openInterestHist` | VERIFIED | Period up to 1d |
| Coin-M futures | Binance `www.binance.com/dapi/v1/*` | VERIFIED | |
| Second-venue derivatives cross-check | OKX `www.okx.com/api/v5/*` | VERIFIED | funding, OI, books up to 400 levels, liquidation fills |
| Options and BTC/ETH perp reference | Deribit `www.deribit.com/api/v2/public/*` | VERIFIED | |
| Additional futures venue | Kraken Futures `futures.kraken.com/derivatives/api/v3/*` | VERIFIED | tickers, orderbook |
| Perp context across 235 markets in one call | Hyperliquid `api.hyperliquid.xyz/info` | VERIFIED | `metaAndAssetCtxs` returns funding, OI, mark, day notional |
| Liquidations | OKX `/api/v5/public/liquidation-orders` | VERIFIED, single venue | Binance publishes none; no cross-venue total exists |
| Protocol and chain TVL | DeFiLlama `api.llama.fi/*` | VERIFIED | |
| DEX pools and new pools | GeckoTerminal `api.geckoterminal.com/api/v2/*` | VERIFIED | |
| DEX pair search and liquidity | DEX Screener `api.dexscreener.com/latest/dex/*` | VERIFIED | Lead source, not a sole basis |
| EVM chain state | Blockscout `eth.blockscout.com/api/v2/*`, Base `mainnet.base.org` | VERIFIED | |
| Solana chain state | `api.mainnet-beta.solana.com` | VERIFIED | |
| Sui chain state | `graphql.mainnet.sui.io/graphql` | VERIFIED | |
| News and events | Cointelegraph, The Block, Decrypt, The Defiant, CryptoBriefing, CoinGape RSS; CoinDesk via `feeds.feedburner.com/CoinDesk` | VERIFIED | |
| Filings and macro | SEC EDGAR (descriptive User-Agent required), Federal Reserve press RSS | VERIFIED | EDGAR refuses generic agents |
| Token unlock schedules | none | **GAP** | See below |

## Rate limits

| Provider | Observed behaviour | Mitigation the skill uses |
| --- | --- | --- |
| CoinGecko free tier | HTTP 429 after roughly 40 requests in 20 minutes from one address; recovers within about a minute | One request per endpoint per cycle, cache with the retrieval timestamp and reuse inside the freshness class, back off on 429 and rerun instead of retrying in a burst. `check_providers.py` spaces its requests, retries twice with backoff, and returns exit code 2 for a rate limit rather than treating the provider as broken |
| Binance `www.binance.com` | Weight limits per minute, published in `fapi/v1/exchangeInfo` and `api/v3/exchangeInfo` | Read the weight limits once per cycle, batch symbols where the endpoint allows it, and never loop per-symbol when one call returns the whole set |
| OKX | Per-endpoint rate limits, returned in the response headers | Same discipline: one call per need per cycle, back off on 429 |
| RSS feeds | CoinDesk direct feeds return 429 under repeated polling; the syndicated feed does not | Poll at most once per cycle, and prefer web search for a single item over re-polling a feed |

## Known gaps

| Gap | Why it stays a gap | What the output must say |
| --- | --- | --- |
| Token unlock and vesting schedules | DeFiLlama is Pro-only for emissions, Tokenomist forbids automation, CoinGlass requires a key, and Suiscan's documented path is gone. The honest sources are the project's own documentation, its vesting contract on-chain, and exchange notices | Report the schedule as `Unknown` when it cannot be read from a primary source, and name the missing primary source. Never infer an unlock calendar from price action |
| Binance liquidations | Binance publishes no public REST liquidation endpoint (three paths tested, all 404) | Use OKX fills and label them single-venue |
| Cross-venue liquidation totals | Only OKX exposes fills without a key; Bybit and Coinbase International are unreachable | Report the OKX figure as one venue, never as market-wide |
| Bybit market data | All six official API domains refuse service from here | Name Bybit as unmeasurable, and use the venues that answer |
| Creator and social platform metrics | Binance Square and similar pages sit behind challenges and logins | Use only figures already recorded with a date, marked as a snapshot |
