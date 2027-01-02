#!/usr/bin/env python3
"""Provider coverage check for the NEXORA skill.

Tests the real endpoint of every provider the skill depends on, from the environment the skill is
running in, and fails loudly when a required provider is unreachable. Run this at the start of any
research cycle. See providers/registry.md for the host-level record behind each entry.

Usage:
    python3 providers/check_providers.py            # table + exit code
    python3 providers/check_providers.py --json     # machine-readable
    python3 providers/check_providers.py --only binance,okx

Exit codes:
    0  every required provider answered
    1  at least one required provider is broken (refused, blocked, wrong payload)
    2  a required provider is rate limited: wait about a minute and rerun, the provider is not broken

The two failure kinds are kept apart on purpose. A rate limit is a timing problem in this run; a 403
or a 451 is a provider-level problem that has to be fixed at the host level in providers/registry.md.

Standard library only. No credentials are used or needed.
"""

from __future__ import annotations

import json
import sys
import time
import urllib.error
import urllib.request

RETRY_STATUS = {429, 500, 502, 503, 504}
RETRY_DELAYS = (3, 6)

USER_AGENT = "Mozilla/5.0 (compatible; NEXORA provider check; research use)"
TIMEOUT = 20

# (id, label, need, method, url, body, expect, must_contain, required)
CHECKS = [
    ("binance-spot", "Binance spot", "spot price and candles", "GET",
     "https://www.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT", None, "json", "lastPrice", True),
    ("binance-vision", "Binance market-data host", "spot fallback host", "GET",
     "https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=2", None, "json", "[", True),
    ("binance-futures", "Binance USD-M futures", "funding and mark price", "GET",
     "https://www.binance.com/fapi/v1/premiumIndex?symbol=BTCUSDT", None, "json", "markPrice", True),
    ("binance-oi", "Binance open interest", "open interest", "GET",
     "https://www.binance.com/fapi/v1/openInterest?symbol=BTCUSDT", None, "json", "openInterest", True),
    ("binance-depth", "Binance futures depth", "order book depth", "GET",
     "https://www.binance.com/fapi/v1/depth?symbol=BTCUSDT&limit=100", None, "json", "bids", True),
    ("binance-oi-hist", "Binance OI history", "positioning over time", "GET",
     "https://www.binance.com/futures/data/openInterestHist?symbol=BTCUSDT&period=1h&limit=3", None, "json", "sumOpenInterest", True),
    ("coingecko-spot", "CoinGecko", "market cap and supply", "GET",
     "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=1", None, "json", "market_cap", True),
    ("coingecko-global", "CoinGecko global", "market aggregates", "GET",
     "https://api.coingecko.com/api/v3/global", None, "json", "total_market_cap", True),
    ("okx-funding", "OKX", "second-venue funding", "GET",
     "https://www.okx.com/api/v5/public/funding-rate?instId=BTC-USDT-SWAP", None, "json", "fundingRate", True),
    ("okx-books", "OKX depth", "order book depth", "GET",
     "https://www.okx.com/api/v5/market/books?instId=BTC-USDT-SWAP&sz=50", None, "json", "asks", True),
    ("okx-liquidations", "OKX liquidations", "liquidation fills", "GET",
     "https://www.okx.com/api/v5/public/liquidation-orders?instType=SWAP&uly=BTC-USDT&state=filled&limit=5", None, "json", "data", False),
    ("deribit", "Deribit", "options and BTC/ETH perp reference", "GET",
     "https://www.deribit.com/api/v2/public/get_order_book?instrument_name=BTC-PERPETUAL&depth=5", None, "json", "result", False),
    ("kraken-futures", "Kraken Futures", "additional futures venue", "GET",
     "https://futures.kraken.com/derivatives/api/v3/tickers", None, "json", "tickers", False),
    ("hyperliquid", "Hyperliquid", "235-market perp context", "POST",
     "https://api.hyperliquid.xyz/info", {"type": "metaAndAssetCtxs"}, "json", "universe", True),
    ("defillama", "DeFiLlama", "protocol and chain TVL", "GET",
     "https://api.llama.fi/v2/chains", None, "json", "tvl", True),
    ("geckoterminal", "GeckoTerminal", "DEX pools", "GET",
     "https://api.geckoterminal.com/api/v2/networks/trending_pools?page=1", None, "json", "data", True),
    ("dexscreener", "DEX Screener", "pair search", "GET",
     "https://api.dexscreener.com/latest/dex/search?q=ETH", None, "json", "pairs", False),
    ("blockscout", "Blockscout", "EVM chain state", "GET",
     "https://eth.blockscout.com/api/v2/stats", None, "json", "total_blocks", False),
    ("base-rpc", "Base RPC", "EVM RPC", "POST",
     "https://mainnet.base.org", {"jsonrpc": "2.0", "id": 1, "method": "eth_blockNumber", "params": []}, "json", "result", False),
    ("solana-rpc", "Solana RPC", "Solana chain state", "POST",
     "https://api.mainnet-beta.solana.com", {"jsonrpc": "2.0", "id": 1, "method": "getHealth", "params": []}, "json", "result", False),
    ("sui-graphql", "Sui GraphQL", "Sui chain state", "POST",
     "https://graphql.mainnet.sui.io/graphql", {"query": "{ checkpoint { sequenceNumber } }"}, "json", "sequenceNumber", False),
    ("cointelegraph-rss", "Cointelegraph RSS", "news", "GET",
     "https://cointelegraph.com/rss", None, "xml", "<rss", False),
    ("theblock-rss", "The Block RSS", "news", "GET",
     "https://www.theblock.co/rss.xml", None, "xml", "<rss", False),
    ("coindesk-feed", "CoinDesk syndicated feed", "news", "GET",
     "https://feeds.feedburner.com/CoinDesk", None, "xml", "<rss", False),
    ("sec-edgar", "SEC EDGAR", "filings", "GET",
     "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000320193&type=10-K&dateb=&owner=include&count=10",
     None, "html", "EDGAR", False),
]

# Providers that are known not to work from this environment, kept here so a run reports them
# instead of silently forgetting them. See providers/registry.md.
KNOWN_UNREACHABLE = [
    ("bybit", "all six official API domains refuse service for this location (HTTP 403)"),
    ("binance-liquidations", "Binance publishes no public REST liquidation endpoint (three paths, all 404)"),
    ("coinglass-api", "public v2 retired (410), v4 requires a key (401)"),
    ("tokenomist", "automated access forbidden by the provider (403 automated_access_not_allowed)"),
    ("coinbase-international", "returns an HTML shell, no JSON"),
    ("defillama-emissions", "Pro API only (HTTP 402)"),
]


def run(check):
    cid, label, need, method, url, body, expect, must_contain, required = check
    headers = {"User-Agent": USER_AGENT, "Accept": "*/*"}
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    started = time.time()
    last_error = None
    for attempt in range(len(RETRY_DELAYS) + 1):
        try:
            request = urllib.request.Request(url, data=data, headers=headers, method=method)
            with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
                raw = response.read(200000).decode("utf-8", "replace")
                status = response.status
            last_error = None
            break
        except urllib.error.HTTPError as error:
            last_error = error
            if error.code in RETRY_STATUS and attempt < len(RETRY_DELAYS):
                time.sleep(RETRY_DELAYS[attempt])
                continue
            body = error.read(160).decode("utf-8", "replace").replace("\n", " ")[:120]
            rate_limited = error.code == 429
            return {
                "id": cid, "label": label, "need": need, "ok": False, "required": required,
                "rate_limited": rate_limited, "status": error.code,
                "ms": int((time.time() - started) * 1000),
                "detail": "rate limited: wait about a minute and rerun, the provider is not broken"
                if rate_limited else body,
            }
        except Exception as error:  # network, TLS, DNS, timeout
            last_error = error
            if attempt < len(RETRY_DELAYS):
                time.sleep(RETRY_DELAYS[attempt])
                continue
            return {
                "id": cid, "label": label, "need": need, "ok": False, "required": required,
                "rate_limited": False, "status": None,
                "ms": int((time.time() - started) * 1000),
                "detail": f"{type(error).__name__}: {error}"[:120],
            }

    if last_error is not None:  # defensive, should not be reached
        return {
            "id": cid, "label": label, "need": need, "ok": False, "required": required,
            "rate_limited": False, "status": None,
            "ms": int((time.time() - started) * 1000),
            "detail": f"{type(last_error).__name__}: {last_error}"[:120],
        }

    if False:  # unreachable branch kept out of the way
        return {
            "id": cid, "label": label, "need": need, "ok": False, "required": required,
            "status": None, "ms": int((time.time() - started) * 1000),
            "detail": f"{type(error).__name__}: {error}"[:120],
        }

    ok = status == 200 and must_contain in raw
    return {
        "id": cid, "label": label, "need": need, "ok": ok, "required": required,
        "status": status, "ms": int((time.time() - started) * 1000),
        "rate_limited": False,
        "detail": "data present" if ok else raw[:120].replace("\n", " "),
    }


def main() -> int:
    args = sys.argv[1:]
    as_json = "--json" in args
    only = None
    for arg in args:
        if arg.startswith("--only"):
            value = arg.split("=", 1)[1] if "=" in arg else ""
            only = {item.strip() for item in value.split(",") if item.strip()}

    checks = [c for c in CHECKS if only is None or c[0] in only]
    results = []
    for index, check in enumerate(checks):
        if index:
            time.sleep(0.4)  # space the requests so free tiers are not tripped by our own burst
        results.append(run(check))

    if as_json:
        print(json.dumps({
            "checked_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "results": results,
            "known_unreachable": [{"id": i, "reason": r} for i, r in KNOWN_UNREACHABLE],
        }, indent=2))
    else:
        print(f"{'result':<8}{'status':>7}{'ms':>7}  {'provider':<28}{'need'}")
        for row in results:
            mark = "OK" if row["ok"] else ("FAIL" if row["required"] else "WARN")
            print(f"{mark:<8}{str(row['status']):>7}{row['ms']:>7}  {row['label']:<28}{row['need']}")
            if not row["ok"]:
                print(f"{'':<22}  -> {row['detail']}")
        print()
        print("Known unreachable, documented in providers/registry.md:")
        for cid, reason in KNOWN_UNREACHABLE:
            print(f"  - {cid}: {reason}")

    failed = [row for row in results if not row["ok"] and row["required"]]
    limited = [row for row in failed if row.get("rate_limited")]
    broken = [row for row in failed if not row.get("rate_limited")]

    if broken:
        print()
        print(f"COVERAGE CHECK FAILED: {len(broken)} required provider(s) broken: "
              + ", ".join(row["id"] for row in broken))
        return 1
    if limited:
        print()
        print(f"COVERAGE CHECK RATE LIMITED: {len(limited)} required provider(s) asked us to slow down: "
              + ", ".join(row["id"] for row in limited) + ". Wait about a minute and rerun.")
        return 2

    print()
    print(f"COVERAGE CHECK PASSED: {len(results)} providers tested, all required ones answered.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
