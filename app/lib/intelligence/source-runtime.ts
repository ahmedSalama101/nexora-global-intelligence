import type { MarketVenueId } from "@/app/lib/intelligence/exchange-markets";

export const MARKET_VENUE_ADAPTERS = [
  { sourceId: "binance-spot", adapterId: "binance-spot", family: "exchange-binance" },
  { sourceId: "coinbase-exchange", adapterId: "coinbase-exchange", family: "exchange-coinbase" },
  { sourceId: "kraken", adapterId: "kraken", family: "exchange-kraken" },
  { sourceId: "dexscreener", adapterId: "dexscreener", family: "onchain-market-dexscreener" },
  { sourceId: "okx", adapterId: "okx", family: "exchange-okx" },
  { sourceId: "bybit", adapterId: "bybit", family: "exchange-bybit" },
  { sourceId: "bitstamp", adapterId: "bitstamp", family: "exchange-bitstamp" },
  { sourceId: "kucoin", adapterId: "kucoin", family: "exchange-kucoin" },
  { sourceId: "gateio", adapterId: "gateio", family: "exchange-gateio" }
] as const satisfies readonly { sourceId: MarketVenueId; adapterId: string; family: string }[];

export type SourceSelectionResult = {
  selected: MarketVenueId[];
  rejected: string[];
};

/**
 * Resolves a caller-provided source selection against adapters that really exist.
 * An omitted selection preserves the current all-venues behaviour.
 * Unknown, display-only, unimplemented and duplicate IDs are never scheduled.
 */
export function resolveMarketVenueSelection(input?: readonly string[] | null): SourceSelectionResult {
  const available = new Set<string>(MARKET_VENUE_ADAPTERS.map(item => item.sourceId));
  if (input == null) {
    return { selected: MARKET_VENUE_ADAPTERS.map(item => item.sourceId), rejected: [] };
  }
  const selected: MarketVenueId[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    const id = raw.trim().toLowerCase();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (!available.has(id)) {
      rejected.push(id);
      continue;
    }
    selected.push(id as MarketVenueId);
  }
  return { selected, rejected };
}


export const DEFI_SOURCE_ADAPTERS = [
  { sourceId: "defillama", adapterId: "defillama", family: "defi-analytics-defillama" }
] as const;

export const DERIVATIVES_SOURCE_ADAPTERS = [
  { sourceId: "binance-derivatives", adapterId: "binance-derivatives", family: "exchange-binance-derivatives" },
  { sourceId: "bybit-derivatives", adapterId: "bybit-derivatives", family: "exchange-bybit-derivatives" },
  { sourceId: "okx-derivatives", adapterId: "okx-derivatives", family: "exchange-okx-derivatives" }
] as const;

export type DerivativesSourceSelectionResult = { selected: string[]; rejected: string[] };

/** Derivatives selection is isolated from Spot venue selection and its IDs. */
export function resolveDerivativesSourceSelection(input?: readonly string[] | null): DerivativesSourceSelectionResult {
  const available = new Set<string>(DERIVATIVES_SOURCE_ADAPTERS.map(item => item.sourceId));
  if (input == null) return { selected: [...available], rejected: [] };
  const selected: string[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    const id = raw.trim().toLowerCase();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (available.has(id)) selected.push(id);
    else rejected.push(id);
  }
  return { selected, rejected };
}

export type DefiSourceSelectionResult = { selected: string[]; rejected: string[] };

/** Resolves DeFi providers only against adapters that are implemented and callable. */
export function resolveDefiSourceSelection(input?: readonly string[] | null): DefiSourceSelectionResult {
  const available = new Set<string>(DEFI_SOURCE_ADAPTERS.map(item => item.sourceId));
  if (input == null) return { selected: [...available], rejected: [] };
  const selected: string[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    const id = raw.trim().toLowerCase();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (!available.has(id)) rejected.push(id);
    else selected.push(id);
  }
  return { selected, rejected };
}


export type AssetSearchSourceSelectionResult = { selected: ("coingecko")[]; rejected: string[] };

/** CoinGecko is currently the only executable asset-directory search adapter. */
export function resolveAssetSearchSourceSelection(input?: readonly string[] | null): AssetSearchSourceSelectionResult {
  if (input == null) return { selected: ["coingecko"], rejected: [] };
  const selected: ("coingecko")[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    const id = raw.trim().toLowerCase();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (id === "coingecko") selected.push("coingecko");
    else rejected.push(id);
  }
  return { selected, rejected };
}
