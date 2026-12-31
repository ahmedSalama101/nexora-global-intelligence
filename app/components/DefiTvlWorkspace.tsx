"use client";

import { useState } from "react";
import { Activity, AlertTriangle, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";

type Protocol = {
  id: string | null;
  name: string;
  symbol: string | null;
  category: string | null;
  chains: string[];
  tvlUsd: number;
  change1dPct: number | null;
  change7dPct: number | null;
};
type Chain = { name: string; chainId: number | null; tvlUsd: number; tokenSymbol: string | null };
type Payload = {
  provider: string;
  observedAt: string;
  totalMatching: number;
  results: Protocol[] | Chain[];
  limitations: string[];
  error?: { message?: string };
};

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

const usd = (value: number) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2
}).format(value);
const pct = (value: number | null) => value === null ? "—" : `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

export default function DefiTvlWorkspace() {
  const [view, setView] = useState<"protocols" | "chains">("protocols");
  const [query, setQuery] = useState("aave");
  const [payload, setPayload] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ view });
      if (view === "protocols" && query.trim()) params.set("q", query.trim());
      params.set("sources", readEnabledSourceIds().includes("defillama") ? "defillama" : "");
      const response = await fetch(`/api/defi?${params.toString()}`, { cache: "no-store" });
      const data = await response.json() as Payload;
      if (!response.ok) throw new Error(data.error?.message ?? "DeFi snapshot failed.");
      setPayload(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "DeFi snapshot failed.");
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }

  const protocols = view === "protocols" ? payload?.results as Protocol[] | undefined : undefined;
  const chains = view === "chains" ? payload?.results as Chain[] | undefined : undefined;

  return <section className="panel defi-panel">
    <div className="panel-header">
      <div><div className="panel-kicker"><Activity size={13}/> DEFI FUNDAMENTALS</div><h2>Protocol & chain TVL</h2><p>Public DeFiLlama snapshots · provider-reported USD values</p></div>
      <span className="status-pill neutral">Read-only</span>
    </div>
    <div className="defi-controls">
      <div className="defi-tabs" role="group" aria-label="DeFi data view">
        <button type="button" className={view === "protocols" ? "active" : ""} onClick={() => { setView("protocols"); setPayload(null); setError(""); }}>Protocols</button>
        <button type="button" className={view === "chains" ? "active" : ""} onClick={() => { setView("chains"); setPayload(null); setError(""); }}>Chains</button>
      </div>
      <form className="market-query" onSubmit={load}>
        {view === "protocols" && <input aria-label="Search protocols" placeholder="Search protocol or category" value={query} onChange={event => setQuery(event.target.value)} maxLength={80}/>}
        <button className="button-primary" type="submit" disabled={loading}>{loading ? <LoaderCircle size={15} className="spin"/> : <RefreshCw size={15}/>} {loading ? "Fetching TVL" : "Refresh TVL"}</button>
      </form>
    </div>
    {error && <div className="discover-error" role="alert"><AlertTriangle size={15}/>{error}</div>}
    {payload && <div className="defi-results">
      <div className="defi-result-meta"><span>{payload.totalMatching.toLocaleString("en-US")} {view} returned</span><span>Retrieved {new Date(payload.observedAt).toLocaleString("en-GB", { timeZone: "UTC" })} UTC</span></div>
      {protocols && <div className="table-wrap"><table><thead><tr><th>PROTOCOL</th><th>CATEGORY</th><th>TVL</th><th>1D</th><th>7D</th><th>CHAINS</th></tr></thead><tbody>
        {protocols.map(item => <tr key={item.id ?? item.name}><td><b>{item.name}</b>{item.symbol && <small className="defi-muted"> {item.symbol}</small>}</td><td>{item.category ?? "—"}</td><td className="number-cell">{usd(item.tvlUsd)}</td><td className="number-cell">{pct(item.change1dPct)}</td><td className="number-cell">{pct(item.change7dPct)}</td><td>{item.chains.slice(0, 3).join(", ")}{item.chains.length > 3 ? ` +${item.chains.length - 3}` : ""}</td></tr>)}
      </tbody></table></div>}
      {chains && <div className="table-wrap"><table><thead><tr><th>CHAIN</th><th>CHAIN ID</th><th>TVL</th><th>NATIVE TOKEN</th></tr></thead><tbody>
        {chains.map(item => <tr key={item.name}><td><b>{item.name}</b></td><td>{item.chainId ?? "—"}</td><td className="number-cell">{usd(item.tvlUsd)}</td><td>{item.tokenSymbol ?? "—"}</td></tr>)}
      </tbody></table></div>}
      <div className="market-integrity-note"><ShieldCheck size={15}/><span>{payload.limitations.join(" ")}</span></div>
    </div>}
    {!payload && !loading && !error && <div className="discover-empty"><div className="discover-empty-icon"><Activity size={22}/></div><b>No DeFi request yet</b><span>Load protocol TVL or chain TVL from the public DeFiLlama API. No credentials required for these documented endpoints.</span></div>}
  </section>;
}
