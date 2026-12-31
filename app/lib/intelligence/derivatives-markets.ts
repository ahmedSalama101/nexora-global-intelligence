export type DerivativesVenueId = "binance-derivatives" | "bybit-derivatives" | "okx-derivatives";

export interface DerivativesObservation {
  sourceId: DerivativesVenueId;
  sourceName: string;
  sourceFamily: string;
  instrument: string;
  contractType: "USDT_PERPETUAL" | "SWAP";
  quoteCurrency: "USDT";
  fundingRate: number | null;
  fundingIntervalHours: number | null;
  nextFundingAt: string | null;
  openInterestRaw: number | null;
  openInterestUnit: "BASE_ASSET" | "CONTRACTS" | "USD_NOTIONAL" | null;
  openInterestUsd: number | null;
  markPrice: number | null;
  indexPrice: number | null;
  providerUpdatedAt: string | null;
  observedAt: string;
}

export interface DerivativesVenueResult {
  sourceId: DerivativesVenueId;
  sourceName: string;
  status: "OK" | "ERROR";
  observation: DerivativesObservation | null;
  error: string | null;
}

type JsonRecord = Record<string, unknown>;
class DerivativesRequestError extends Error {}

function record(value: unknown): JsonRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as JsonRecord : null;
}
function numeric(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  if (value === "") return null;
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}
function iso(value: unknown, milliseconds = true): string | null {
  const parsed = numeric(value);
  if (parsed === null || parsed <= 0) return null;
  const date = new Date(milliseconds ? parsed : parsed * 1000);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}
async function json(url: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { headers: { accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(7000) });
  } catch {
    throw new DerivativesRequestError("Derivatives endpoint could not be reached.");
  }
  if (response.status === 429) throw new DerivativesRequestError("Derivatives provider rate limit reached.");
  if (!response.ok) throw new DerivativesRequestError(`Derivatives provider returned HTTP ${response.status}.`);
  try { return await response.json() as unknown; }
  catch { throw new DerivativesRequestError("Derivatives provider returned invalid JSON."); }
}
function error(sourceId: DerivativesVenueId, sourceName: string, cause: unknown): DerivativesVenueResult {
  return { sourceId, sourceName, status: "ERROR", observation: null, error: cause instanceof Error ? cause.message : "Unknown derivatives error." };
}
function ok(observation: DerivativesObservation): DerivativesVenueResult {
  return { sourceId: observation.sourceId, sourceName: observation.sourceName, status: "OK", observation, error: null };
}
function normalizeDerivativesSymbol(input: string): string {
  const symbol = input.trim().toUpperCase();
  if (!/^[A-Z0-9]{2,15}$/.test(symbol)) throw new DerivativesRequestError("Enter a valid base-asset ticker.");
  return symbol;
}

export function parseBinanceDerivatives(payload: { premium?: unknown; interest?: unknown; funding?: unknown; fundingInfo?: unknown }, symbol: string, observedAt: string): DerivativesVenueResult {
  const premium = record(payload.premium);
  const interest = record(payload.interest);
  const funding = Array.isArray(payload.funding) ? record(payload.funding[0]) : record(payload.funding);
  const fundingInfo = Array.isArray(payload.fundingInfo) ? (payload.fundingInfo as unknown[]).map(record).find(item => item?.symbol === `${symbol}USDT`) : null;
  const instrument = `${symbol}USDT`;
  if (!premium || premium.symbol !== instrument || !interest || interest.symbol !== instrument || !funding) {
    return error("binance-derivatives", "Binance USD-M Futures", new DerivativesRequestError("Binance returned no exact USD-M perpetual instrument."));
  }
  const markPrice = numeric(premium.markPrice);
  const indexPrice = numeric(premium.indexPrice);
  const openInterestRaw = numeric(interest.openInterest);
  const fundingRate = numeric(premium.lastFundingRate ?? funding.fundingRate);
  const openInterestUsd = openInterestRaw !== null && markPrice !== null ? openInterestRaw * markPrice : null;
  if (markPrice === null || markPrice <= 0) return error("binance-derivatives", "Binance USD-M Futures", new DerivativesRequestError("Binance returned an invalid mark price."));
  return ok({
    sourceId: "binance-derivatives", sourceName: "Binance USD-M Futures", sourceFamily: "exchange-binance-derivatives",
    instrument, contractType: "USDT_PERPETUAL", quoteCurrency: "USDT",
    fundingRate, fundingIntervalHours: numeric(fundingInfo?.fundingIntervalHours) ?? 8, nextFundingAt: iso(premium.nextFundingTime),
    openInterestRaw, openInterestUnit: openInterestRaw === null ? null : "BASE_ASSET", openInterestUsd,
    markPrice, indexPrice, providerUpdatedAt: iso(premium.time), observedAt
  });
}

export function parseBybitDerivatives(payload: { ticker?: unknown; interest?: unknown; funding?: unknown }, symbol: string, observedAt: string): DerivativesVenueResult {
  const tickerRoot = record(payload.ticker);
  const tickerResult = record(tickerRoot?.result);
  const ticker = Array.isArray(tickerResult?.list) ? record(tickerResult.list[0]) : null;
  const interestRoot = record(payload.interest);
  const interestResult = record(interestRoot?.result);
  const interestItem = Array.isArray(interestResult?.list) ? record(interestResult.list[0]) : null;
  const fundingRoot = record(payload.funding);
  const fundingResult = record(fundingRoot?.result);
  const fundingItem = Array.isArray(fundingResult?.list) ? record(fundingResult.list[0]) : null;
  const instrument = `${symbol}USDT`;
  if (tickerRoot?.retCode !== 0 || tickerResult?.category !== "linear" || ticker?.symbol !== instrument || interestRoot?.retCode !== 0 || interestResult?.symbol !== instrument || !interestItem) {
    return error("bybit-derivatives", "Bybit USDT Perpetual", new DerivativesRequestError("Bybit returned no exact linear perpetual instrument."));
  }
  const markPrice = numeric(ticker.markPrice);
  const indexPrice = numeric(ticker.indexPrice);
  const openInterestRaw = numeric(interestItem.openInterest);
  const fundingRate = numeric(ticker.fundingRate ?? fundingItem?.fundingRate);
  const openInterestUsd = openInterestRaw !== null && markPrice !== null ? openInterestRaw * markPrice : null;
  if (markPrice === null || markPrice <= 0) return error("bybit-derivatives", "Bybit USDT Perpetual", new DerivativesRequestError("Bybit returned an invalid mark price."));
  return ok({
    sourceId: "bybit-derivatives", sourceName: "Bybit USDT Perpetual", sourceFamily: "exchange-bybit-derivatives",
    instrument, contractType: "USDT_PERPETUAL", quoteCurrency: "USDT",
    fundingRate, fundingIntervalHours: null, nextFundingAt: iso(ticker.nextFundingTime),
    openInterestRaw, openInterestUnit: openInterestRaw === null ? null : "BASE_ASSET", openInterestUsd,
    markPrice, indexPrice, providerUpdatedAt: iso(ticker.updatedTime), observedAt
  });
}

export function parseOkxDerivatives(payload: { ticker?: unknown; interest?: unknown; funding?: unknown; index?: unknown }, symbol: string, observedAt: string): DerivativesVenueResult {
  const tickerRoot = record(payload.ticker);
  const ticker = Array.isArray(tickerRoot?.data) ? record(tickerRoot.data[0]) : null;
  const interestRoot = record(payload.interest);
  const interest = Array.isArray(interestRoot?.data) ? record(interestRoot.data[0]) : null;
  const fundingRoot = record(payload.funding);
  const funding = Array.isArray(fundingRoot?.data) ? record(fundingRoot.data[0]) : null;
  const indexRoot = record(payload.index);
  const index = Array.isArray(indexRoot?.data) ? record(indexRoot.data[0]) : null;
  const instrument = `${symbol}-USDT-SWAP`;
  if (tickerRoot?.code !== "0" || ticker?.instId !== instrument || interestRoot?.code !== "0" || interest?.instId !== instrument || fundingRoot?.code !== "0" || funding?.instId !== instrument) {
    return error("okx-derivatives", "OKX USDT Swap", new DerivativesRequestError("OKX returned no exact USDT swap instrument."));
  }
  const markPrice = numeric(ticker.markPx);
  const indexPrice = numeric(index?.idxPx);
  const openInterestRaw = numeric(interest.oi);
  const openInterestUsd = numeric(interest.oiUsd);
  const fundingRate = numeric(funding.fundingRate);
  const fundingTime = numeric(funding.fundingTime);
  const nextFundingTime = numeric(funding.nextFundingTime);
  const fundingIntervalHours = fundingTime !== null && nextFundingTime !== null && nextFundingTime > fundingTime
    ? (nextFundingTime - fundingTime) / 3_600_000 : null;
  if (markPrice === null || markPrice <= 0) return error("okx-derivatives", "OKX USDT Swap", new DerivativesRequestError("OKX returned an invalid mark price."));
  return ok({
    sourceId: "okx-derivatives", sourceName: "OKX USDT Swap", sourceFamily: "exchange-okx-derivatives",
    instrument, contractType: "SWAP", quoteCurrency: "USDT",
    fundingRate, fundingIntervalHours, nextFundingAt: iso(funding.nextFundingTime),
    openInterestRaw, openInterestUnit: openInterestRaw === null ? null : "CONTRACTS", openInterestUsd,
    markPrice, indexPrice, providerUpdatedAt: iso(ticker.ts), observedAt
  });
}

async function binance(symbol: string, observedAt: string): Promise<DerivativesVenueResult> {
  const pair = `${symbol}USDT`;
  try {
    const [premium, interest, funding, fundingInfo] = await Promise.all([
      json(`https://fapi.binance.com/fapi/v1/premiumIndex?symbol=${pair}`),
      json(`https://fapi.binance.com/fapi/v1/openInterest?symbol=${pair}`),
      json(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${pair}&limit=1`),
      json("https://fapi.binance.com/fapi/v1/fundingInfo")
    ]);
    return parseBinanceDerivatives({ premium, interest, funding, fundingInfo }, symbol, observedAt);
  } catch (cause) { return error("binance-derivatives", "Binance USD-M Futures", cause); }
}
async function bybit(symbol: string, observedAt: string): Promise<DerivativesVenueResult> {
  const pair = `${symbol}USDT`;
  try {
    const [ticker, interest, funding] = await Promise.all([
      json(`https://api.bybit.com/v5/market/tickers?category=linear&symbol=${pair}`),
      json(`https://api.bybit.com/v5/market/open-interest?category=linear&symbol=${pair}&intervalTime=5min&limit=1`),
      json(`https://api.bybit.com/v5/market/funding/history?category=linear&symbol=${pair}&limit=1`)
    ]);
    return parseBybitDerivatives({ ticker, interest, funding }, symbol, observedAt);
  } catch (cause) { return error("bybit-derivatives", "Bybit USDT Perpetual", cause); }
}
async function okx(symbol: string, observedAt: string): Promise<DerivativesVenueResult> {
  const swap = `${symbol}-USDT-SWAP`;
  const indexId = `${symbol}-USDT`;
  try {
    const [ticker, interest, funding, index] = await Promise.all([
      json(`https://www.okx.com/api/v5/public/mark-price?instType=SWAP&instId=${swap}`),
      json(`https://www.okx.com/api/v5/public/open-interest?instType=SWAP&instId=${swap}`),
      json(`https://www.okx.com/api/v5/public/funding-rate?instId=${swap}`),
      json(`https://www.okx.com/api/v5/market/index-tickers?instId=${indexId}`)
    ]);
    return parseOkxDerivatives({ ticker, interest, funding, index }, symbol, observedAt);
  } catch (cause) { return error("okx-derivatives", "OKX USDT Swap", cause); }
}

export async function getDerivativesSnapshot(symbolInput: string, enabled?: readonly DerivativesVenueId[]) {
  const symbol = normalizeDerivativesSymbol(symbolInput);
  const observedAt = new Date().toISOString();
  const selected = enabled ?? ["binance-derivatives", "bybit-derivatives", "okx-derivatives"];
  const tasks = selected.map(sourceId => sourceId === "binance-derivatives" ? binance(symbol, observedAt)
    : sourceId === "bybit-derivatives" ? bybit(symbol, observedAt) : okx(symbol, observedAt));
  const venues = await Promise.all(tasks);
  return {
    symbol, generatedAt: new Date().toISOString(), venues,
    successfulSources: venues.filter(item => item.status === "OK").length,
    totalSources: venues.length,
    liquidationFeed: {
      status: "WEBSOCKET_NOT_CONNECTED",
      events: [],
      limitation: "Public REST snapshots do not provide a consistent, cross-venue liquidation tape here. Live liquidation events require exchange-specific WebSocket streams; no liquidation values are inferred."
    },
    limitations: [
      "Funding rates are provider-reported rates for each venue's current contract; intervals can differ.",
      "Open-interest raw units are retained per provider. USD notional is exposed only where a provider supplies it or the linear contract quantity can be multiplied by its mark price.",
      "USD-M linear perpetuals and OKX swaps are kept distinct; raw open-interest values must not be compared across contract specifications.",
      "Liquidations are not populated from an assumed REST snapshot; a separate WebSocket ingestion service is required."
    ]
  };
}
