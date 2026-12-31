export type MarketVenueId = "binance-spot" | "coinbase-exchange" | "kraken" | "dexscreener" | "okx" | "bybit" | "bitstamp" | "kucoin" | "gateio";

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


interface OkxTicker {
  instId?: string; last?: string; open24h?: string; high24h?: string; low24h?: string;
  vol24h?: string; volCcy24h?: string; ts?: string;
}
export function parseOkxTicker(payload: unknown, symbol: string, observedAt: string): MarketVenueResult {
  const data = (payload as { code?: string; data?: unknown } | null);
  const ticker = Array.isArray(data?.data) ? data.data[0] as OkxTicker | undefined : undefined;
  if (data?.code !== "0" || !ticker || ticker.instId !== `${symbol}-USDT`) {
    return failed("okx", "OKX", new VenueRequestError("OKX returned no exact USDT spot instrument."));
  }
  const lastPrice = numberValue(ticker.last);
  if (lastPrice === null || lastPrice <= 0) return failed("okx", "OKX", new VenueRequestError("OKX returned an invalid last price."));
  const open = numberValue(ticker.open24h);
  return result("okx", "OKX", "https://www.okx.com/", "exchange-okx", symbol, ticker.instId, "USDT", {
    lastPrice, volume24hBase: numberValue(ticker.vol24h), volume24hQuote: numberValue(ticker.volCcy24h),
    priceChange24hPct: open === null ? null : changePct(lastPrice, open),
    high24h: numberValue(ticker.high24h), low24h: numberValue(ticker.low24h),
    providerUpdatedAt: updatedAt(numberValue(ticker.ts))
  }, observedAt);
}
async function okx(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  try {
    const payload = await getJson<unknown>(`https://www.okx.com/api/v5/market/ticker?instId=${encodeURIComponent(`${symbol}-USDT`)}`);
    return parseOkxTicker(payload, symbol, observedAt);
  } catch (error) { return failed("okx", "OKX", error); }
}

interface BybitTicker {
  symbol?: string; lastPrice?: string; prevPrice24h?: string; price24hPcnt?: string;
  highPrice24h?: string; lowPrice24h?: string; volume24h?: string; turnover24h?: string;
}
export function parseBybitTicker(payload: unknown, symbol: string, observedAt: string): MarketVenueResult {
  const data = payload as { retCode?: number; result?: { category?: string; list?: unknown } } | null;
  const ticker = Array.isArray(data?.result?.list) ? data.result.list[0] as BybitTicker | undefined : undefined;
  if (data?.retCode !== 0 || data?.result?.category !== "spot" || !ticker || ticker.symbol !== `${symbol}USDT`) {
    return failed("bybit", "Bybit", new VenueRequestError("Bybit returned no exact USDT spot instrument."));
  }
  const lastPrice = numberValue(ticker.lastPrice);
  if (lastPrice === null || lastPrice <= 0) return failed("bybit", "Bybit", new VenueRequestError("Bybit returned an invalid last price."));
  const change = numberValue(ticker.price24hPcnt);
  return result("bybit", "Bybit", "https://www.bybit.com/", "exchange-bybit", symbol, ticker.symbol, "USDT", {
    lastPrice, volume24hBase: numberValue(ticker.volume24h), volume24hQuote: numberValue(ticker.turnover24h),
    priceChange24hPct: change === null ? null : change * 100,
    high24h: numberValue(ticker.highPrice24h), low24h: numberValue(ticker.lowPrice24h),
    providerUpdatedAt: null
  }, observedAt);
}
async function bybit(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  try {
    const payload = await getJson<unknown>(`https://api.bybit.com/v5/market/tickers?category=spot&symbol=${encodeURIComponent(`${symbol}USDT`)}`);
    return parseBybitTicker(payload, symbol, observedAt);
  } catch (error) { return failed("bybit", "Bybit", error); }
}


interface KucoinTicker {
  symbol?: string; last?: string; changeRate?: string; high?: string; low?: string;
  vol?: string; volValue?: string;
}
export function parseKucoinTicker(payload: unknown, symbol: string, observedAt: string): MarketVenueResult {
  const root = payload as { code?: string; data?: { time?: number; ticker?: unknown } } | null;
  const ticker = Array.isArray(root?.data?.ticker)
    ? (root.data!.ticker as KucoinTicker[]).find(item => item.symbol === `${symbol}-USDT`)
    : undefined;
  const lastPrice = numberValue(ticker?.last);
  if (root?.code !== "200000" || !ticker || lastPrice === null || lastPrice <= 0) {
    return failed("kucoin", "KuCoin", new VenueRequestError("KuCoin returned no valid exact USDT spot ticker."));
  }
  const change = numberValue(ticker.changeRate);
  return result("kucoin", "KuCoin", "https://www.kucoin.com/", "exchange-kucoin", symbol, ticker.symbol!, "USDT", {
    lastPrice, volume24hBase: numberValue(ticker.vol), volume24hQuote: numberValue(ticker.volValue),
    priceChange24hPct: change === null ? null : change * 100,
    high24h: numberValue(ticker.high), low24h: numberValue(ticker.low),
    providerUpdatedAt: updatedAt(numberValue(root.data?.time ?? null))
  }, observedAt);
}
async function kucoin(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  try {
    const payload = await getJson<unknown>("https://api.kucoin.com/api/v1/market/allTickers");
    return parseKucoinTicker(payload, symbol, observedAt);
  } catch (error) { return failed("kucoin", "KuCoin", error); }
}

interface GateTicker {
  currency_pair?: string; last?: string; change_percentage?: string;
  high_24h?: string; low_24h?: string; base_volume?: string; quote_volume?: string;
}
export function parseGateTicker(payload: unknown, symbol: string, observedAt: string): MarketVenueResult {
  const pair = `${symbol}_USDT`;
  const ticker = Array.isArray(payload)
    ? (payload as GateTicker[]).find(item => item.currency_pair === pair)
    : undefined;
  const lastPrice = numberValue(ticker?.last);
  if (!ticker || lastPrice === null || lastPrice <= 0) {
    return failed("gateio", "Gate.io", new VenueRequestError("Gate.io returned no valid exact USDT spot ticker."));
  }
  return result("gateio", "Gate.io", "https://www.gate.com/", "exchange-gateio", symbol, pair, "USDT", {
    lastPrice, volume24hBase: numberValue(ticker.base_volume), volume24hQuote: numberValue(ticker.quote_volume),
    priceChange24hPct: numberValue(ticker.change_percentage),
    high24h: numberValue(ticker.high_24h), low24h: numberValue(ticker.low_24h),
    providerUpdatedAt: null
  }, observedAt);
}
async function gateio(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  try {
    const pair = `${symbol}_USDT`;
    const payload = await getJson<unknown>(`https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${encodeURIComponent(pair)}`);
    return parseGateTicker(payload, symbol, observedAt);
  } catch (error) { return failed("gateio", "Gate.io", error); }
}

interface BitstampTicker {
  last?: string; open?: string; high?: string; low?: string; volume?: string; timestamp?: string;
}
export function parseBitstampTicker(payload: unknown, symbol: string, observedAt: string): MarketVenueResult {
  const ticker = payload as BitstampTicker | null;
  const lastPrice = numberValue(ticker?.last);
  if (!ticker || lastPrice === null || lastPrice <= 0) {
    return failed("bitstamp", "Bitstamp", new VenueRequestError("Bitstamp returned an invalid ticker payload."));
  }
  const pair = `${symbol.toLowerCase()}usd`;
  const open = numberValue(ticker.open);
  const timestamp = numberValue(ticker.timestamp);
  return result("bitstamp", "Bitstamp", "https://www.bitstamp.net/", "exchange-bitstamp", symbol, `${symbol}/USD`, "USD", {
    lastPrice, volume24hBase: numberValue(ticker.volume), volume24hQuote: null,
    priceChange24hPct: open === null ? null : changePct(lastPrice, open),
    high24h: numberValue(ticker.high), low24h: numberValue(ticker.low),
    providerUpdatedAt: timestamp === null ? null : updatedAt(timestamp * 1000)
  }, observedAt);
}
async function bitstamp(symbol: string, observedAt: string): Promise<MarketVenueResult> {
  try {
    const pair = `${symbol.toLowerCase()}usd`;
    const payload = await getJson<unknown>(`https://www.bitstamp.net/api/v2/ticker/${encodeURIComponent(pair)}/`);
    return parseBitstampTicker(payload, symbol, observedAt);
  } catch (error) { return failed("bitstamp", "Bitstamp", error); }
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
  const selected: readonly MarketVenueId[] = enabledSourceIds ?? ["binance-spot", "coinbase-exchange", "kraken", "dexscreener", "okx", "bybit", "bitstamp"];
  const adapters: Record<MarketVenueId, (asset: string, at: string) => Promise<MarketVenueResult>> = {
    "binance-spot": binance,
    "coinbase-exchange": coinbase,
    kraken,
    dexscreener: dexScreener,
    okx,
    bybit,
    bitstamp,
    kucoin,
    gateio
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
