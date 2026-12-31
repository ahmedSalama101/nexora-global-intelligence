export type MarketVenueId = "binance-spot" | "coinbase-exchange" | "kraken" | "dexscreener";

export interface MarketVenueObservation {
  sourceId: MarketVenueId;
  sourceName: string;
  sourceUrl: string;
  sourceFamily: string;
  sourceKind: "EXCHANGE" | "AGGREGATOR";
  symbol: string;
  pair: string;
  quoteCurrency: string;
  lastPrice: number;
  volume24hBase: number | null;
  volume24hQuote: number | null;
  priceChange24hPct: number | null;
  high24h: number | null;
  low24h: number | null;
  providerUpdatedAt: string | null;
  observedAt: string;
}

export interface MarketVenueResult {
  sourceId: MarketVenueId;
  sourceName: string;
  status: "OK" | "ERROR";
  observation: MarketVenueObservation | null;
  error: string | null;
}

class VenueRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VenueRequestError";
  }
}

function numberValue(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function requiredNumber(value: unknown, field: string): number {
  const parsed = numberValue(value);
  if (parsed === null) throw new VenueRequestError(`Exchange response is missing valid ${field}.`);
  return parsed;
}

async function getJson<T>(url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(7000)
    });
  } catch {
    throw new VenueRequestError("Exchange endpoint could not be reached.");
  }
  if (response.status === 429) throw new VenueRequestError("Exchange rate limit reached.");
  if (!response.ok) throw new VenueRequestError(`Exchange returned HTTP ${response.status}.`);
  try {
    return await response.json() as T;
  } catch {
    throw new VenueRequestError("Exchange returned invalid JSON.");
  }
}

function changePct(last: number, open: number): number | null {
  return open > 0 ? ((last - open) / open) * 100 : null;
}

function updatedAt(epochMs: number | null): string | null {
  return epochMs !== null && Number.isFinite(epochMs) && epochMs > 0
    ? new Date(epochMs).toISOString()
    : null;
}

function result(
  sourceId: MarketVenueId,
  sourceName: string,
  sourceUrl: string,
  sourceFamily: string,
  symbol: string,
  pair: string,
  quoteCurrency: string,
  values: Omit<MarketVenueObservation, "sourceId" | "sourceName" | "sourceUrl" | "sourceFamily" | "sourceKind" | "symbol" | "pair" | "quoteCurrency" | "observedAt">,
  observedAt: string
): MarketVenueResult {
  return {
    sourceId,
    sourceName,
    status: "OK",
    error: null,
    observation: {
      sourceId, sourceName, sourceUrl, sourceFamily,
      sourceKind: sourceId === "dexscreener" ? "AGGREGATOR" : "EXCHANGE",
      symbol, pair, quoteCurrency, ...values, observedAt
    }
  };
}

function failed(sourceId: MarketVenueId, sourceName: string, error: unknown): MarketVenueResult {
  return {
    sourceId,
    sourceName,
    status: "ERROR",
    observation: null,
    error: error instanceof Error ? error.message : "Unknown exchange error."
  };
}


interface DexScreenerPair {
  chainId?: string;
  dexId?: string;
  url?: string;
  pairAddress?: string;
  baseToken?: { symbol?: string; address?: string };
  quoteToken?: { symbol?: string };
  priceUsd?: string;
  volume?: { h24?: number };
  priceChange?: { h24?: number };
  liquidity?: { usd?: number };
}

export function parseDexScreenerPairs(
  payload: unknown,
  symbol: string,
  observedAt: string
): MarketVenueResult {
  const pairs = (payload as { pairs?: unknown } | null)?.pairs;
  if (!Array.isArray(pairs)) return failed("dexscreener", "DEX Screener", new VenueRequestError("DEX Screener response did not contain a pairs array."));
  const matching = (pairs as DexScreenerPair[])
    .filter(pair => pair && pair.baseToken?.symbol?.toUpperCase() === symbol.toUpperCase())
    .filter(pair => {
      const price = numberValue(pair.priceUsd);
      return price !== null && price > 0;
    })
    .sort((a, b) => (numberValue(b.liquidity?.usd) ?? 0) - (numberValue(a.liquidity?.usd) ?? 0));
  const pair = matching[0];
  if (!pair) return failed("dexscreener", "DEX Screener", new VenueRequestError("DEX Screener returned no liquid pair with the requested base-asset ticker."));
  const lastPrice = requiredNumber(pair.priceUsd, "USD price");
  const quoteSymbol = pair.quoteToken?.symbol?.toUpperCase() || "USD";
  const sourceUrl = typeof pair.url === "string" && pair.url.startsWith("https://")
    ? pair.url
    : "https://dexscreener.com/";
  return result(
    "dexscreener", "DEX Screener", sourceUrl, "onchain-market-dexscreener",
    symbol.toUpperCase(), `${symbol.toUpperCase()}/${quoteSymbol}`, "USD",
    {
      lastPrice,
      volume24hBase: null,
      volume24hQuote: numberValue(pair.volume?.h24),
      priceChange24hPct: numberValue(pair.priceChange?.h24),
      high24h: null,
      low24h: null,
      providerUpdatedAt: null
    },
    observedAt
  );
}

async function dexScreener(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  try {
    const payload = await getJson<unknown>(
      `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(symbol)}`
    );
    return parseDexScreenerPairs(payload, symbol, observedAt);
  } catch (error) {
    return failed("dexscreener", "DEX Screener", error);
  }
}

async function binance(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  const pair = `${symbol}USDT`;
  try {
    const data = await getJson<{
      symbol?: string; lastPrice?: string; volume?: string; quoteVolume?: string;
      priceChangePercent?: string; highPrice?: string; lowPrice?: string; closeTime?: number;
    }>(`https://data-api.binance.vision/api/v3/ticker/24hr?symbol=${encodeURIComponent(pair)}`);
    const lastPrice = requiredNumber(data.lastPrice, "last price");
    return result(
      "binance-spot", "Binance Spot", "https://www.binance.com/",
      "exchange-binance", symbol, pair, "USDT",
      {
        lastPrice,
        volume24hBase: numberValue(data.volume),
        volume24hQuote: numberValue(data.quoteVolume),
        priceChange24hPct: numberValue(data.priceChangePercent),
        high24h: numberValue(data.highPrice),
        low24h: numberValue(data.lowPrice),
        providerUpdatedAt: updatedAt(numberValue(data.closeTime))
      },
      observedAt
    );
  } catch (error) {
    return failed("binance-spot", "Binance Spot", error);
  }
}

async function coinbase(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  const pair = `${symbol}-USD`;
  try {
    const data = await getJson<{
      open?: string; high?: string; low?: string; volume?: string; last?: string;
    }>(`https://api.exchange.coinbase.com/products/${encodeURIComponent(pair)}/stats`);
    const lastPrice = requiredNumber(data.last, "last price");
    const volume24hBase = numberValue(data.volume);
    const open = numberValue(data.open);
    return result(
      "coinbase-exchange", "Coinbase Exchange", "https://www.coinbase.com/",
      "exchange-coinbase", symbol, pair, "USD",
      {
        lastPrice,
        volume24hBase,
        volume24hQuote: volume24hBase === null ? null : volume24hBase * lastPrice,
        priceChange24hPct: open === null ? null : changePct(lastPrice, open),
        high24h: numberValue(data.high),
        low24h: numberValue(data.low),
        providerUpdatedAt: null
      },
      observedAt
    );
  } catch (error) {
    return failed("coinbase-exchange", "Coinbase Exchange", error);
  }
}

async function kraken(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  const base = symbol === "BTC" ? "XBT" : symbol;
  const pair = `${base}USD`;
  try {
    const data = await getJson<{
      error?: string[];
      result?: Record<string, {
        c?: string[]; o?: string; h?: string[]; l?: string[]; v?: string[];
      }>;
    }>(`https://api.kraken.com/0/public/Ticker?pair=${encodeURIComponent(pair)}`);
    if (data.error?.length) throw new VenueRequestError("Kraken reported a market-pair error.");
    const ticker = data.result ? Object.values(data.result)[0] : undefined;
    if (!ticker) throw new VenueRequestError("Kraken did not return the requested market pair.");
    const lastPrice = requiredNumber(ticker.c?.[0], "last price");
    const volume24hBase = numberValue(ticker.v?.[1]);
    const open = numberValue(ticker.o);
    const high24h = numberValue(ticker.h?.[1]);
    const low24h = numberValue(ticker.l?.[1]);
    return result(
      "kraken", "Kraken", "https://pro.kraken.com/",
      "exchange-kraken", symbol, pair, "USD",
      {
        lastPrice,
        volume24hBase,
        volume24hQuote: volume24hBase === null ? null : volume24hBase * lastPrice,
        priceChange24hPct: open === null ? null : changePct(lastPrice, open),
        high24h,
        low24h,
        providerUpdatedAt: null
      },
      observedAt
    );
  } catch (error) {
    return failed("kraken", "Kraken", error);
  }
}

export async function getIndependentMarketSnapshot(symbolInput: string, enabledSourceIds?: readonly MarketVenueId[]): Promise<{
  symbol: string;
  generatedAt: string;
  successfulSources: number;
  totalSources: number;
  venues: MarketVenueResult[];
}> {
  const symbol = symbolInput.trim().toUpperCase();
  const generatedAt = new Date().toISOString();
  const selected: readonly MarketVenueId[] = enabledSourceIds ?? ["binance-spot", "coinbase-exchange", "kraken"];
  const adapters: Record<MarketVenueId, (asset: string, at: string) => Promise<MarketVenueResult>> = {
    "binance-spot": binance,
    "coinbase-exchange": coinbase,
    kraken
  };
  const venues = await Promise.all(selected.map(sourceId => adapters[sourceId](symbol, generatedAt)));
  return {
    symbol,
    generatedAt,
    successfulSources: venues.filter(venue => venue.status === "OK").length,
    totalSources: venues.length,
    venues
  };
}
