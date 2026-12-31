"use client";

import { useState } from "react";
import { Activity, AlertTriangle, Clock3, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";

type Observation = {
  sourceId: string; sourceName: string; instrument: string; contractType: string;
  fundingRate: number | null; fundingIntervalHours: number | null; nextFundingAt: string | null;
  openInterestRaw: number | null; openInterestUnit: string | null; openInterestUsd: number | null;
  markPrice: number | null; indexPrice: number | null; providerUpdatedAt: string | null; observedAt: string;
};
type ResponseData = {
  symbol: string; generatedAt: string; successfulSources: number; totalSources: number;
  venues: { sourceId: string; sourceName: string; status: "OK" | "ERROR"; observation: Observation | null; error: string | null }[];
  liquidationFeed: { status: string; events: { id: string; sourceId: string; instrument: string; liquidationSide: "LONG" | "SHORT" | "UNKNOWN"; quantity: number; quantityUnit: string; price: number; priceType: string; notionalUsd: number | null; eventAt: string }[]; latestEventAt: string | null; collectors?: { sourceId: string; state: string; lastConnectedAt: string | null; lastMessageAt: string | null; updatedAt: string; detail: string | null }[]; limitation: string };
  liquidationContext: { eventId: string; eventSourceId: string; observationSourceId: string; timeDeltaMs: number; interpretation: "TEMPORAL_CONTEXT_ONLY" }[];
  limitations: string[];
  error?: { message?: string };
};

const SETTINGS_KEY = "nexora.source-settings.v1";
const DERIVATIVE_SOURCES = ["binance-derivatives", "bybit-derivatives", "okx-derivatives"];
function enabledSources(): string[] {
  try {
    const saved = window.localStorage.getItem(SETTINGS_KEY);
    if (!saved) return [...DERIVATIVE_SOURCES];
    const enabled = (JSON.parse(saved) as { enabled?: unknown }).enabled;
    const selected = Array.isArray(enabled) ? enabled.filter((item): item is string => typeof item === "string" && DERIVATIVE_SOURCES.includes(item)) : [];
    return selected.length ? selected : [...DERIVATIVE_SOURCES];
  } catch { return [...DERIVATIVE_SOURCES]; }
}
function money(value: number | null): string {
  return value === null ? "Not reported" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 4 }).format(value);
}
function compact(value: number | null): string {
  return value === null ? "Not reported" : new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 3 }).format(value);
}
function time(value: string | null): string {
  return value ? `${new Date(value).toLocaleString()} ` : "Not reported";
}
export default function DerivativesWorkspace() {
  const [symbol, setSymbol] = useState("BTC");
  const [data, setData] = useState<ResponseData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function refresh(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ symbol: symbol.trim().toUpperCase(), sources: enabledSources().join(",") });
      const response = await fetch(`/api/market/derivatives?${params.toString()}`, { cache: "no-store" });
      const payload = await response.json() as ResponseData;
      if (!response.ok && !payload.venues) throw new Error(payload.error?.message ?? "Derivatives snapshot failed.");
      setData(payload);
      if (!payload.successfulSources) setError("No enabled derivatives source returned an observation.");
    } catch (cause) { setData(null); setError(cause instanceof Error ? cause.message : "Derivatives snapshot failed."); }
    finally { setLoading(false); }
  }
  return <section className="panel venue-panel derivatives-panel">
    <div className="panel-header"><div><div className="panel-kicker"><Activity size={13}/> DERIVATIVES INTELLIGENCE</div><h2>Perpetuals & futures snapshot</h2><p>Funding, open interest, mark and index prices from exchange-native APIs.</p></div><span className="status-pill neutral">Read-only</span></div>
    <form className="market-query" onSubmit={refresh}>
      <label htmlFor="derivatives-symbol">ASSET TICKER</label>
      <input id="derivatives-symbol" value={symbol} onChange={event => setSymbol(event.target.value.toUpperCase())} minLength={2} maxLength={15}/>
      <button className="button-primary" type="submit" disabled={loading}>{loading ? <LoaderCircle size={15} className="spin"/> : <RefreshCw size={15}/>} {loading ? "Fetching" : "Refresh derivatives"}</button>
    </form>
    {error && <div className="discover-error" role="alert"><AlertTriangle size={15}/>{error}</div>}
    {data && <>
      <div className="market-summary-grid">
        <article className="panel market-summary-card"><small>LIVE SOURCE COVERAGE</small><b>{data.successfulSources} <span>/ {data.totalSources}</span></b><p>Valid provider responses</p></article>
        <article className="panel market-summary-card"><small>STORED LIQUIDATION EVENTS</small><b>{data.liquidationFeed.events.length}</b><p>{data.liquidationFeed.status.replaceAll("_", " ").toLowerCase()} · last 24h</p></article>
        <article className="panel market-summary-card"><small>SNAPSHOT TIME</small><b>{time(data.generatedAt)}</b><p>Application retrieval timestamp</p></article>
      </div>
      <div className="venue-list">
        {data.venues.map(venue => {
          const item = venue.observation;
          return <article className="venue-row derivatives-row" key={venue.sourceId}>
            <div className="venue-identity"><span className="venue-mark">{venue.sourceName.slice(0,1)}</span><div><b>{venue.sourceName}</b><small>{item?.instrument ?? venue.sourceId} · {item?.contractType ?? "Perpetual"}</small></div></div>
            {item ? <div className="derivatives-metrics">
              <div><small>FUNDING RATE</small><b>{item.fundingRate === null ? "Not reported" : `${(item.fundingRate * 100).toFixed(5)}%`}</b><small>Interval {item.fundingIntervalHours ? `${item.fundingIntervalHours}h` : "provider-defined"}</small></div>
              <div><small>OPEN INTEREST</small><b>{compact(item.openInterestRaw)}</b><small>{item.openInterestUnit ?? "Unit unavailable"} · USD {compact(item.openInterestUsd)}</small></div>
              <div><small>MARK / INDEX</small><b>{money(item.markPrice)}</b><small>Index {money(item.indexPrice)}</small></div>
              <div><small>NEXT FUNDING</small><b>{time(item.nextFundingAt)}</b><small>Provider time {time(item.providerUpdatedAt)}</small></div>
            </div> : <div className="venue-error"><AlertTriangle size={14}/>{venue.error ?? "No observation returned."}</div>}
          </article>;
        })}
      </div>
      
      <div className="market-integrity-note"><ShieldCheck size={15}/><span>{data.liquidationFeed.limitation}</span></div>
      <div className="collector-status-grid">
        {(data.liquidationFeed.collectors ?? []).map(collector => <div className="collector-status-item" key={collector.sourceId}>
          <span className={collector.state === "CONNECTED" ? "collector-dot connected" : "collector-dot"} />
          <b>{collector.sourceId.replace("-derivatives", "")}</b>
          <small>{collector.state.toLowerCase()} · last message {time(collector.lastMessageAt)}</small>
        </div>)}
        {!(data.liquidationFeed.collectors ?? []).length && <div className="collector-status-item"><b>Collector status not reported</b><small>Start the standalone worker after database migration.</small></div>}
      </div>
      <div className="liquidation-events">
        <div className="panel-header"><div><div className="panel-kicker"><Activity size={13}/> LIQUIDATION TAPE</div><h3>Recent observed events</h3><p>Provider-specific observations; {data.liquidationContext.length} time-aligned context links within five minutes. Context is not causation.</p></div></div>
        {data.liquidationFeed.events.length ? <div className="venue-list">
          {data.liquidationFeed.events.slice(0, 20).map(event => <article className="venue-row liquidation-event-row" key={event.id}>
            <div className="venue-identity"><span className="venue-mark">{event.liquidationSide === "LONG" ? "L" : event.liquidationSide === "SHORT" ? "S" : "?"}</span><div><b>{event.liquidationSide} liquidation</b><small>{event.sourceId.replace("-derivatives", "")} · {event.instrument} · {data.liquidationContext.filter(link => link.eventId === event.id).length} nearby context links</small></div></div>
            <div className="derivatives-metrics liquidation-event-metrics">
              <div><small>SIZE</small><b>{compact(event.quantity)}</b><small>{event.quantityUnit.replaceAll("_", " ")}</small></div>
              <div><small>REFERENCE PRICE</small><b>{money(event.price)}</b><small>{event.priceType.replaceAll("_", " ").toLowerCase()}</small></div><div><small>USD NOTIONAL</small><b>{event.notionalUsd === null ? "Unavailable" : money(event.notionalUsd)}</b></div>
              <div><small>EVENT TIME</small><b>{time(event.eventAt)}</b></div>
            </div>
          </article>)}
        </div> : <div className="discover-empty"><div className="discover-empty-icon"><Activity size={22}/></div><b>No persisted liquidation events</b><span>Apply migration 0003 and run the separate worker. Empty data is not interpreted as zero liquidations.</span></div>}
      </div>
      <ul className="derivatives-limitations">{data.limitations.map(item => <li key={item}>{item}</li>)}</ul>
    </>}
    {!data && !loading && !error && <div className="discover-empty"><div className="discover-empty-icon"><Activity size={22}/></div><b>No derivatives request yet</b><span>Fetch funding, open interest and mark/index snapshots from enabled perpetual-contract venues.</span></div>}
  </section>;
}
