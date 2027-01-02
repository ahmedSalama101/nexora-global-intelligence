#!/usr/bin/env python3
"""NEXORA universe inventory: enumerate and classify every instrument the venues list.

The trading universe is not crypto only. Binance lists tokenized equities, commodities,
indices and FX next to crypto perps, and OKX does the same on both swap and spot. This
script builds the real universe from the venues' own instrument metadata so a cycle can
scan all of it and route each instrument to the analysis method its class requires.

Classification is data-driven, never inferred from a ticker guess:

  Binance USD-M futures  -> symbol.underlyingType  (COIN, EQUITY, HK_EQUITY, KR_EQUITY,
                            TW_EQUITY, CN_EQUITY, COMMODITY, INDEX, FX, PREMARKET)
  Binance COIN-M futures -> all crypto
  Binance spot           -> all crypto, except tokens that track a commodity (PAXG, XAUT)
  OKX swap / spot        -> instrument.instCategory (1 crypto, 3 equity, 4 commodity)

Anything the venue does not classify is reported as `other`, listed by name, and can fail
the run with --strict. An unknown class is never silently treated as crypto.

Hosts come from providers/registry.md: the canonical Binance API hosts refuse service for
this location, the provider's own website host serves the same public paths, and OKX is
reached on www.okx.com.

Usage:
    python3 providers/universe_inventory.py
    python3 providers/universe_inventory.py --json-out /tmp/universe.json
    python3 providers/universe_inventory.py --venues binance_usdm,okx_swap --strict
    python3 providers/universe_inventory.py --offline --cache-dir .cache/universe

Exit codes: 0 clean, 1 unclassified instruments under --strict, 2 a provider failed.
Standard library only.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone

MAP_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "asset-class-map.json")
DEFAULT_CACHE = os.path.join(".cache", "universe")
USER_AGENT = "nexora-universe-inventory/1.0 (+research; read-only)"

VENUES = {
    "binance_spot": "https://www.binance.com/api/v3/exchangeInfo",
    "binance_usdm": "https://www.binance.com/fapi/v1/exchangeInfo",
    "binance_coinm": "https://www.binance.com/dapi/v1/exchangeInfo",
    "okx_swap": "https://www.okx.com/api/v5/public/instruments?instType=SWAP",
    "okx_spot": "https://www.okx.com/api/v5/public/instruments?instType=SPOT",
}

# Equity class -> the primary listing session the contract tracks.
SESSIONS = {
    "EQUITY": "US (NYSE/Nasdaq, 09:30-16:00 ET)",
    "HK_EQUITY": "HK (HKEX, 09:30-16:00 HKT)",
    "KR_EQUITY": "KR (KRX, 09:00-15:30 KST)",
    "TW_EQUITY": "TW (TWSE, 09:00-13:30 TPE)",
    "CN_EQUITY": "CN (SSE/SZSE, 09:30-15:00 CST)",
    "PREMARKET": "none (private company, no listed session)",
}

CLASSES = ("crypto", "tokenized_equity", "premarket_equity", "commodity", "index", "fx", "other")


def load_map(path: str) -> dict:
    with open(path, "r", encoding="utf-8") as handle:
        return json.load(handle)


def fetch(name: str, url: str, cache_dir: str, offline: bool, retries: int = 3) -> dict:
    """Fetch a venue payload, caching the raw body so a run can be replayed offline."""
    os.makedirs(cache_dir, exist_ok=True)
    cached = os.path.join(cache_dir, name + ".json")
    if offline:
        if not os.path.exists(cached):
            raise RuntimeError("%s: offline and no cached payload at %s" % (name, cached))
        with open(cached, "r", encoding="utf-8") as handle:
            return json.load(handle)

    last_error = None
    for attempt in range(1, retries + 1):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(request, timeout=45) as response:
                body = response.read()
            payload = json.loads(body.decode("utf-8"))
            with open(cached, "wb") as handle:
                handle.write(body)
            return payload
        except (urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError, TimeoutError) as exc:
            last_error = "%s: %s" % (type(exc).__name__, exc)
            if attempt < retries:
                time.sleep(2 * attempt)
    raise RuntimeError("%s: all %d attempts failed (%s)" % (name, retries, last_error))


def record(venue, symbol, base, quote, market_type, status, asset_class, sub_class,
           session, source_field, raw_class):
    return {
        "venue": venue,
        "symbol": symbol,
        "base": base,
        "quote": quote,
        "market_type": market_type,
        "status": status,
        "tradeable": str(status).upper() in ("TRADING", "LIVE", "1", "TRUE"),
        "asset_class": asset_class,
        "sub_class": sub_class,
        "session": session,
        "class_source": source_field,
        "class_raw": raw_class,
    }


def classify_binance_futures(payload: dict, venue: str, cmap: dict, out: list, unknown: list) -> None:
    type_map = cmap["binance_underlying_type"]
    index_bases = cmap["binance_index_base"]
    for item in payload.get("symbols", []):
        raw = item.get("underlyingType")
        contract = item.get("contractType", "")
        base = item.get("baseAsset") or ""
        status = item.get("status") or item.get("contractStatus")
        market_type = "perp" if contract in ("PERPETUAL", "TRADIFI_PERPETUAL") else "future"
        if raw is None:  # coin-M payload carries no underlyingType
            entry = record(venue, item.get("symbol"), base, item.get("quoteAsset", "USD"),
                           market_type, status, "crypto", contract or "crypto", None,
                           "venue_default", None)
            out.append(entry)
            continue
        mapped = type_map.get(raw)
        if mapped is None:
            unknown.append({"venue": venue, "symbol": item.get("symbol"), "raw": raw,
                            "field": "underlyingType"})
            out.append(record(venue, item.get("symbol"), base, item.get("quoteAsset", ""),
                              market_type, status, "other", None, None, "underlyingType", raw))
            continue
        asset_class = mapped["class"]
        sub_class = mapped.get("sub")
        session = SESSIONS.get(raw)
        if raw == "INDEX":
            sub_class = index_bases.get(base, "other_index")
        if raw == "PREMARKET":
            asset_class = "premarket_equity"
        out.append(record(venue, item.get("symbol"), base, item.get("quoteAsset", ""),
                          market_type, status, asset_class, sub_class, session,
                          "underlyingType", raw))


def classify_binance_spot(payload: dict, venue: str, cmap: dict, out: list, unknown: list) -> None:
    linked = set(cmap["commodity_linked_spot_tokens"])
    for item in payload.get("symbols", []):
        base = item.get("baseAsset") or ""
        sub = "commodity_linked_token" if base in linked else "crypto"
        out.append(record(venue, item.get("symbol"), base, item.get("quoteAsset", ""),
                          "spot", item.get("status"), "crypto", sub, None,
                          "venue_default+commodity_map", None))


def classify_okx(payload: dict, venue: str, cmap: dict, out: list, unknown: list) -> None:
    category_map = cmap["okx_inst_category"]
    commodity_codes = set(cmap["commodity_codes"])
    for item in payload.get("data", []):
        raw = item.get("instCategory")
        inst_id = item.get("instId")
        family = item.get("instFamily") or inst_id
        base = family.split("-")[0] if family else ""
        quote = family.split("-")[1] if family and family.count("-") >= 1 else ""
        state = item.get("state")
        market_type = "spot" if item.get("instType") == "SPOT" else "perp"
        mapped = category_map.get(str(raw))
        if mapped is None:
            unknown.append({"venue": venue, "symbol": inst_id, "raw": raw, "field": "instCategory"})
            out.append(record(venue, inst_id, base, quote, market_type, state, "other",
                              None, None, "instCategory", raw))
            continue
        asset_class = mapped
        sub_class = None
        session = None
        if asset_class == "tokenized_equity":
            sub_class = "listed_equity"
            session = SESSIONS["EQUITY"]
        elif asset_class == "commodity":
            sub_class = "metal" if base in commodity_codes else "commodity"
        if item.get("preMktSwTime") and asset_class == "crypto":
            sub_class = "pre_market_contract"
        out.append(record(venue, inst_id, base, quote, market_type, state, asset_class,
                          sub_class, session, "instCategory", raw))


def summarise(records: list, unknown: list, fetched_at: str) -> dict:
    by_venue = defaultdict(lambda: Counter())
    tradeable = defaultdict(lambda: Counter())
    for entry in records:
        by_venue[entry["venue"]][entry["asset_class"]] += 1
        if entry["tradeable"]:
            tradeable[entry["venue"]][entry["asset_class"]] += 1

    # One asset can be listed on several venues; count distinct bases per class too.
    distinct = defaultdict(set)
    for entry in records:
        if entry["tradeable"]:
            distinct[entry["asset_class"]].add(entry["base"])

    class_totals = Counter()
    for entry in records:
        class_totals[entry["asset_class"]] += 1

    return {
        "generated_at_utc": fetched_at,
        "instruments_total": len(records),
        "instruments_tradeable": sum(1 for e in records if e["tradeable"]),
        "by_class": dict(sorted(class_totals.items())),
        "by_class_tradeable": dict(sorted(
            Counter(e["asset_class"] for e in records if e["tradeable"]).items())),
        "distinct_assets_by_class": {k: len(v) for k, v in sorted(distinct.items())},
        "by_venue": {venue: dict(sorted(counter.items())) for venue, counter in sorted(by_venue.items())},
        "by_venue_tradeable": {venue: dict(sorted(counter.items()))
                               for venue, counter in sorted(tradeable.items())},
        "unclassified": unknown,
    }


def print_report(summary: dict, records: list) -> None:
    print("NEXORA universe inventory  %s" % summary["generated_at_utc"])
    print("instruments: %d total, %d tradeable" % (summary["instruments_total"],
                                                   summary["instruments_tradeable"]))
    print()
    header = "%-18s %-18s %8s %8s %8s" % ("venue", "class", "listed", "tradeable", "assets")
    print(header)
    print("-" * len(header))
    for venue, classes in summary["by_venue"].items():
        for asset_class, listed in classes.items():
            trade = summary["by_venue_tradeable"].get(venue, {}).get(asset_class, 0)
            print("%-18s %-18s %8d %8d %8s" % (venue, asset_class, listed, trade, "-"))
    print()
    print("%-18s %10s %10s" % ("class", "tradeable", "assets"))
    print("-" * 40)
    for asset_class in CLASSES:
        trade = summary["by_class_tradeable"].get(asset_class, 0)
        assets = summary["distinct_assets_by_class"].get(asset_class, 0)
        if trade or assets:
            print("%-18s %10d %10d" % (asset_class, trade, assets))
    print()

    non_crypto = [e for e in records if e["tradeable"] and e["asset_class"] != "crypto"]
    sessions = Counter(e["session"] or "n/a" for e in non_crypto if e["asset_class"] != "commodity")
    if sessions:
        print("non-crypto session map:")
        for session, count in sorted(sessions.items()):
            print("  %-38s %d" % (session, count))
        print()

    if summary["unclassified"]:
        print("UNCLASSIFIED (must be reviewed, never assumed crypto):")
        for item in summary["unclassified"][:40]:
            print("  %s %s raw=%s via %s" % (item["venue"], item["symbol"], item["raw"], item["field"]))
        if len(summary["unclassified"]) > 40:
            print("  ... %d more" % (len(summary["unclassified"]) - 40))
        print()
    else:
        print("unclassified: none")
        print()


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="Enumerate and classify the full venue universe.")
    parser.add_argument("--venues", default=",".join(VENUES),
                        help="comma-separated subset of: " + ", ".join(VENUES))
    parser.add_argument("--json-out", help="write the full record set to this path")
    parser.add_argument("--cache-dir", default=DEFAULT_CACHE, help="raw payload cache directory")
    parser.add_argument("--offline", action="store_true", help="replay cached payloads, no network")
    parser.add_argument("--strict", action="store_true",
                        help="exit 1 when any instrument could not be classified")
    parser.add_argument("--class-map", default=MAP_PATH, help="classification map path")
    args = parser.parse_args(argv)

    cmap = load_map(args.class_map)
    wanted = [v.strip() for v in args.venues.split(",") if v.strip()]
    bad = [v for v in wanted if v not in VENUES]
    if bad:
        print("unknown venue(s): %s" % ", ".join(bad), file=sys.stderr)
        return 2

    records, unknown, failures = [], [], []
    for venue in wanted:
        try:
            payload = fetch(venue, VENUES[venue], args.cache_dir, args.offline)
        except RuntimeError as exc:
            failures.append(str(exc))
            print("PROVIDER FAILURE %s" % exc, file=sys.stderr)
            continue
        if venue == "binance_spot":
            classify_binance_spot(payload, venue, cmap, records, unknown)
        elif venue in ("binance_usdm", "binance_coinm"):
            classify_binance_futures(payload, venue, cmap, records, unknown)
        else:
            classify_okx(payload, venue, cmap, records, unknown)

    if failures:
        print("inventory incomplete: %d venue(s) failed" % len(failures), file=sys.stderr)
        return 2

    fetched_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    summary = summarise(records, unknown, fetched_at)
    summary["venues_requested"] = wanted
    summary["cache_dir"] = args.cache_dir
    print_report(summary, records)

    if args.json_out:
        with open(args.json_out, "w", encoding="utf-8") as handle:
            json.dump({"summary": summary, "instruments": records}, handle, indent=1)
        print("wrote %s" % args.json_out)

    if unknown and args.strict:
        print("%d unclassified instrument(s): review asset-class-map.json" % len(unknown),
              file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
