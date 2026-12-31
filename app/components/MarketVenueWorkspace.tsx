"use client";

import { useState } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Clock3, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import type { MarketVenueResult } from "@/app/lib/intelligence/exchange-markets";
import { formatMarketMoney } from "@/app/lib/intelligence/format";
import { normalizeAssetTicker } from "@/app/lib/intelligence/market-symbol";
import TradingViewChart from "@/app/components/TradingViewChart";

interface MarketResponse {
  symbol: string;
  generatedAt: string;
  successfulSources: number;
  totalSources: number;
  venues: MarketVenueResult[];
  error?: { message?: string; code?: string };
}

const SOURCE_SETTINGS_KEY = "nexora.source-settings.v1";
function readEnabledSourceIds(): string[] {
  const defaults = ["coingecko","binance-spot","coinbase-exchange","kraken","dexscreener","okx","bybit","bitstamp","kucoin","gateio","defillama"];
  try {
    const raw = window.localStorage.getItem(SOURCE_SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as { enabled?: unknown };
    return Array.isArray(parsed.enabled) ? parsed.enabled.filter((id): id is string => typeof id === "string") : defaults;
  } catch {
    return defaults;
  }
}

function compact(value: number | null): string {
  if (value === null) return "Not reported";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value);
}

function timestamp(value: string | null): string {
  if (!value) return "Provider timestamp unavailable";
  return `${new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" }).format(new Date(value))} UTC`;
}

export default function MarketVenueWorkspace() {
  const [symbol, setSymbol] = useState("BTC");
  const [chartSymbol, setChartSymbol] = useState("BTC");
  const [snapshot, setSnapshot] = useState<MarketResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tradingViewEnabled, setTradingViewEnabled] = useState(false);

  async function loadMarket(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = normalizeAssetTicker(symbol);
    if (!validation.symbol) {
      setError(validation.error ?? "Enter a valid asset ticker.");
      return;
    }
    const normalized = validation.symbol;
    setChartSymbol(normalized);
    setLoading(true);
    setError("");
    try {
      const enabledSources = readEnabledSourceIds();
      setTradingViewEnabled(enabledSources.includes("tradingview"));
      const marketSources = enabledSources.filter(id => ["binance-spot","coinbase-exchange","kraken","dexscreener","okx","bybit","bitstamp","kucoin","gateio"].includes(id));
      const params = new URLSearchParams({ symbol: normalized, sources: marketSources.join(",") });
      const response = await fetch(`/api/market/venues?${params.toString()}`, { cache: "no-store" });
      const payload = await response.json() as MarketResponse;
      if (!response.ok && !payload.venues) throw new Error(payload.error?.message ?? "Market snapshot failed.");
      setSnapshot(payload);
      if (payload.successfulSources === 0) setError("No enabled market source returned a valid observation for this asset.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Market snapshot failed. Retry.");
      setSnapshot(null);
    } finally {
      setLoading(false);
    }
  }

  const observations = snapshot?.venues.filter(item => item.observation) ?? [];
  const exchangeObservations = observations.filter(item => item.observation?.sourceKind === "EXCHANGE");
  const prices = exchangeObservations.map(item => item.observation!.lastPrice);
  const quoteCurrencies = new Set(exchangeObservations.map(item => item.observation!.quoteCurrency));
  const comparableQuotes = quoteCurrencies.size === 1;
  const spread = comparableQuotes && prices.length > 1 ? Math.max(...prices) - Math.min(...prices) : null;
  const spreadPct = spread !== null && Math.min(...prices) > 0 ? spread / Math.min(...prices) * 100 : null;

  return <section className="market-workspace">
    <div className="panel market-intro">
      <div className="panel-kicker"><Activity size={13}/> INDEPENDENT MARKET DATA</div>
      <h2>Cross-source market snapshot</h2>
      <p>Compare exchange-native spot statistics with separately identified DEX market aggregates. Source family, quote currency and timestamps remain explicit.</p>
      <form className="market-query" onSubmit={loadMarket}>
        <label htmlFor="market-symbol">ASSET TICKER</label>
        <input id="market-symbol" value={symbol} onChange={event => setSymbol(event.target.value.toUpperCase())} minLength={2} maxLength={15} aria-label="Asset ticker" />
        <button className="button-primary" type="submit" disabled={loading}>{loading ? <LoaderCircle size={15} className="spin"/> : <RefreshCw size={15}/>} {loading ? "Fetching sources" : "Refresh market"}</button>
      </form>
      <div className="market-source-note"><ShieldCheck size={14}/> Read-only public endpoints <span>·</span> No trading or wallet access <span>·</span> Partial venue failures are preserved</div>
    </div>

    {tradingViewEnabled && <TradingViewChart symbol={chartSymbol} />}

    {error && <div className="discover-error" role="alert"><AlertTriangle size={16}/><span>{error}</span><button onClick={() => setError("")}>Dismiss</button></div>}

    {snapshot && <>
      <div className="market-summary-grid">
        <article className="panel market-summary-card"><small>MARKET SOURCE COVERAGE</small><b>{snapshot.successfulSources} <span>/ {snapshot.totalSources}</span></b><p>Successful source responses</p></article>
        <article className="panel market-summary-card"><small>OBSERVED PRICE RANGE</small><b>{!comparableQuotes ? "Mixed quotes" : spread === null ? "—" : formatMarketMoney(spread, exchangeObservations[0]?.observation?.quoteCurrency ?? "USD")}</b><p>{comparableQuotes ? "Absolute spread across returned exchange venues" : "USD and USDT quotes are kept separate"}</p></article>
        <article className="panel market-summary-card"><small>RELATIVE PRICE SPREAD</small><b>{!comparableQuotes ? "Not comparable" : spreadPct === null ? "—" : `${spreadPct.toFixed(4)}%`}</b><p>{comparableQuotes ? "Lowest to highest observed quote" : "Requires a common quote currency"}</p></article>
      </div>

      <div className="panel venue-panel">
        <div className="panel-header"><div><div className="panel-kicker">SOURCE-BY-SOURCE OBSERVATIONS</div><h2>{snapshot.symbol} source comparison</h2><p>Retrieved {timestamp(snapshot.generatedAt)}</p></div><span className="status-pill neutral">Spot + DEX markets</span></div>
        <div className="venue-list">
          {snapshot.venues.map(venue => {
            const item = venue.observation;
            const positive = (item?.priceChange24hPct ?? 0) >= 0;
            return <article className="venue-row" key={venue.sourceId}>
              <div className="venue-identity"><span className="venue-mark">{venue.sourceName.slice(0,1)}</span><div><b>{venue.sourceName}</b><small>{item?.sourceKind === "AGGREGATOR" ? "DEX aggregate" : "Exchange"} · {item?.pair ?? snapshot.symbol} · {item?.sourceId ?? venue.sourceId}</small></div></div>
              {item ? <>
                <div className="venue-price"><b>{formatMarketMoney(item.lastPrice, item.quoteCurrency)}</b><small>{item.quoteCurrency} quote</small></div>
                <div className={item.priceChange24hPct === null ? "venue-change neutral-change" : positive ? "venue-change positive-change" : "venue-change negative-change"}>{item.priceChange24hPct === null ? "—" : <>{positive ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>} {item.priceChange24hPct.toFixed(2)}%</>}</div>
                <div className="venue-volume"><small>24H QUOTE VOLUME</small><b>{compact(item.volume24hQuote)} {item.quoteCurrency}</b></div>
                <div className="venue-range"><small>24H RANGE</small><b>{formatMarketMoney(item.low24h, item.quoteCurrency)} – {formatMarketMoney(item.high24h, item.quoteCurrency)}</b></div>
                <div className="venue-time"><Clock3 size={12}/><span>Observed {timestamp(item.observedAt)}<br/>{timestamp(item.providerUpdatedAt)}</span></div>
              </> : <div className="venue-error"><AlertTriangle size={14}/><span>{venue.error ?? "No observation returned."}</span></div>}
            </article>;
          })}
        </div>
        <div className="market-integrity-note"><ShieldCheck size={15}/><span>Observations are provider-reported, not independently verified. DEX aggregator observations are not exchange venues and are excluded from the exchange-to-exchange spread. USD and USDT quotes remain separate.</span></div>
      </div>
    </>}

    {!snapshot && !loading && !error && <div className="discover-empty"><div className="discover-empty-icon"><Activity size={22}/></div><b>No market request yet</b><span>Enter a ticker and refresh to retrieve public market observations from enabled exchange and DEX sources.</span></div>}
  </section>;
}
