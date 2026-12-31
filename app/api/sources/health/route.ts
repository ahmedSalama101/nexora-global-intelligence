import { NextResponse } from "next/server";
import { classifySourceProbe, summarizeSourceProbes, type RuntimeProbeState } from "@/app/lib/intelligence/source-health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ProbeRecord {
  sourceId: string;
  sourceName: string;
  endpoint: string;
  state: RuntimeProbeState;
  reason: string;
  latencyMs: number | null;
  checkedAt: string;
  httpStatus: number | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function probeJson(
  sourceId: string,
  sourceName: string,
  endpoint: string,
  validate: (payload: unknown) => boolean,
  options: { headers?: Record<string, string>; configured?: boolean } = {}
): Promise<ProbeRecord> {
  const checkedAt = new Date().toISOString();
  if (options.configured === false) {
    const classified = classifySourceProbe({
      ok: false, latencyMs: 0, configured: false, validPayload: false
    });
    return {
      sourceId, sourceName, endpoint, state: classified.state, reason: classified.reason,
      latencyMs: null, checkedAt, httpStatus: null
    };
  }

  const started = Date.now();
  let response: Response;
  try {
    response = await fetch(endpoint, {
      headers: { accept: "application/json", ...options.headers },
      cache: "no-store",
      signal: AbortSignal.timeout(7000)
    });
  } catch {
    const latencyMs = Date.now() - started;
    const classified = classifySourceProbe({
      ok: false, latencyMs, configured: true, validPayload: false
    });
    return {
      sourceId, sourceName, endpoint, state: classified.state, reason: classified.reason,
      latencyMs, checkedAt, httpStatus: null
    };
  }

  const latencyMs = Date.now() - started;
  if (!response.ok) {
    const classified = classifySourceProbe({
      ok: false, status: response.status, latencyMs, configured: true, validPayload: false
    });
    return {
      sourceId, sourceName, endpoint, state: classified.state, reason: classified.reason,
      latencyMs, checkedAt, httpStatus: response.status
    };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  const classified = classifySourceProbe({
    ok: true, status: response.status, latencyMs, configured: true, validPayload: validate(payload)
  });
  return {
    sourceId, sourceName, endpoint, state: classified.state, reason: classified.reason,
    latencyMs, checkedAt, httpStatus: response.status
  };
}

export async function GET() {
  const coingeckoKey = process.env.COINGECKO_DEMO_API_KEY;
  const probes = await Promise.all([
    probeJson(
      "binance-spot", "Binance Spot",
      "https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT",
      payload => isRecord(payload) && typeof payload.lastPrice === "string" && Number.isFinite(Number(payload.lastPrice))
    ),
    probeJson(
      "coinbase-exchange", "Coinbase Exchange",
      "https://api.exchange.coinbase.com/products/BTC-USD/stats",
      payload => isRecord(payload) && typeof payload.last === "string" && Number.isFinite(Number(payload.last))
    ),
    probeJson(
      "kraken", "Kraken",
      "https://api.kraken.com/0/public/Ticker?pair=XBTUSD",
      payload => {
        if (!isRecord(payload) || !isRecord(payload.result)) return false;
        const ticker = Object.values(payload.result)[0];
        return isRecord(ticker) && Array.isArray(ticker.c) &&
          typeof ticker.c[0] === "string" && Number.isFinite(Number(ticker.c[0]));
      }
    ),


    probeJson(
      "dexscreener", "DEX Screener",
      "https://api.dexscreener.com/latest/dex/search?q=BTC",
      payload => isRecord(payload) && Array.isArray(payload.pairs) &&
        payload.pairs.some(item => isRecord(item) && isRecord(item.baseToken) &&
          item.baseToken.symbol === "BTC" && typeof item.priceUsd === "string" &&
          Number.isFinite(Number(item.priceUsd)))
    ),
    probeJson(
      "okx", "OKX",
      "https://www.okx.com/api/v5/market/ticker?instId=BTC-USDT",
      payload => isRecord(payload) && payload.code === "0" && Array.isArray(payload.data) &&
        payload.data.some(item => isRecord(item) && item.instId === "BTC-USDT" &&
          typeof item.last === "string" && Number.isFinite(Number(item.last)))
    ),
    probeJson(
      "bybit", "Bybit",
      "https://api.bybit.com/v5/market/tickers?category=spot&symbol=BTCUSDT",
      payload => isRecord(payload) && payload.retCode === 0 && isRecord(payload.result) &&
        Array.isArray(payload.result.list) && payload.result.list.some(item =>
          isRecord(item) && item.symbol === "BTCUSDT" &&
          typeof item.lastPrice === "string" && Number.isFinite(Number(item.lastPrice)))
    ),
    probeJson(
      "bitstamp", "Bitstamp",
      "https://www.bitstamp.net/api/v2/ticker/btcusd/",
      payload => isRecord(payload) && typeof payload.last === "string" &&
        Number.isFinite(Number(payload.last))
    ),

    probeJson(
      "kucoin", "KuCoin",
      "https://api.kucoin.com/api/v1/market/allTickers",
      payload => isRecord(payload) && payload.code === "200000" && isRecord(payload.data) &&
        Array.isArray(payload.data.ticker) && payload.data.ticker.some(item =>
          isRecord(item) && item.symbol === "BTC-USDT" &&
          typeof item.last === "string" && Number.isFinite(Number(item.last)))
    ),
    probeJson(
      "gateio", "Gate.io",
      "https://api.gateio.ws/api/v4/spot/tickers?currency_pair=BTC_USDT",
      payload => Array.isArray(payload) && payload.some(item =>
        isRecord(item) && item.currency_pair === "BTC_USDT" &&
        typeof item.last === "string" && Number.isFinite(Number(item.last)))
    ),
    probeJson(
      "binance-derivatives", "Binance USD-M Futures",
      "https://fapi.binance.com/fapi/v1/premiumIndex?symbol=BTCUSDT",
      payload => isRecord(payload) && payload.symbol === "BTCUSDT" &&
        typeof payload.markPrice === "string" && Number.isFinite(Number(payload.markPrice))
    ),
    probeJson(
      "bybit-derivatives", "Bybit USDT Perpetual",
      "https://api.bybit.com/v5/market/tickers?category=linear&symbol=BTCUSDT",
      payload => isRecord(payload) && payload.retCode === 0 && isRecord(payload.result) &&
        Array.isArray(payload.result.list) && payload.result.list.some(item =>
          isRecord(item) && item.symbol === "BTCUSDT" &&
          typeof item.markPrice === "string" && Number.isFinite(Number(item.markPrice)))
    ),
    probeJson(
      "okx-derivatives", "OKX USDT Swap",
      "https://www.okx.com/api/v5/public/mark-price?instType=SWAP&instId=BTC-USDT-SWAP",
      payload => isRecord(payload) && payload.code === "0" && Array.isArray(payload.data) &&
        payload.data.some(item => isRecord(item) && item.instId === "BTC-USDT-SWAP" &&
          typeof item.markPx === "string" && Number.isFinite(Number(item.markPx)))
    ),
    probeJson(
      "defillama", "DefiLlama",
      "https://api.llama.fi/v2/chains",
      payload => Array.isArray(payload) && payload.length > 0 &&
        payload.some(item => isRecord(item) && typeof item.name === "string" && Number.isFinite(item.tvl))
    ),
    probeJson(
      "coingecko", "CoinGecko",
      "https://api.coingecko.com/api/v3/ping",
      payload => isRecord(payload) && typeof payload.gecko_says === "string",
      { configured: Boolean(coingeckoKey), headers: coingeckoKey ? { "x-cg-demo-api-key": coingeckoKey } : undefined }
    )
  ]);

  const summary = summarizeSourceProbes(probes.map(probe => probe.state));
  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    mode: "LIVE_EPHEMERAL_PROBES",
    summary,
    probes,
    limitations: [
      "This endpoint performs read-only, live probes of fourteen implemented API adapters; TradingView is display-only and is intentionally excluded.",
      "A successful probe validates only the sampled endpoint and response shape, not complete provider coverage or data correctness.",
      "Probe results are ephemeral and are not persisted; they do not represent historical uptime, SLA, or continuous monitoring.",
      "CoinGecko remains NOT_CHECKED until COINGECKO_DEMO_API_KEY is configured.",
      "Source-catalogue health fields remain unchanged; this response is a runtime snapshot only."
    ]
  }, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=30" }
  });
}
