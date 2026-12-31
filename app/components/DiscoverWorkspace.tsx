"use client";

import { useState } from "react";
import { ArrowRight, ExternalLink, LoaderCircle, Search, ShieldAlert, Database, Clock3, RotateCw } from "lucide-react";
import type { EntitySearchResult, ResearchSnapshot } from "@/app/lib/intelligence/types";

type ApiFailure = { error?: { message?: string; code?: string } };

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

function formatNumber(value: number | null, currency = false): string {
  if (value === null) return "Not reported";
  return new Intl.NumberFormat("en-US", currency
    ? { style: "currency", currency: "USD", maximumFractionDigits: value < 1 ? 8 : 2 }
    : { maximumFractionDigits: 2, notation: Math.abs(value) >= 1_000_000 ? "compact" : "standard" }
  ).format(value);
}

function formatDate(value: string | null): string {
  if (!value) return "Timestamp not supplied by provider";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" }).format(new Date(value)) + " UTC";
}

export default function DiscoverWorkspace({ mode = "Discover" }: { mode?: "Discover" | "Research" }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<EntitySearchResult[]>([]);
  const [selected, setSelected] = useState<EntitySearchResult | null>(null);
  const [snapshot, setSnapshot] = useState<ResearchSnapshot | null>(null);
  const [busy, setBusy] = useState<"search" | "research" | null>(null);
  const [error, setError] = useState("");
  const [retrievedAt, setRetrievedAt] = useState<string | null>(null);

  async function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim().length < 2) {
      setError("Enter at least two characters to search.");
      return;
    }
    setBusy("search");
    setError("");
    setSnapshot(null);
    setSelected(null);
    setResults([]);
    try {
      const enabledSources = readEnabledSourceIds();
      const params = new URLSearchParams({ q: query.trim(), sources: enabledSources.includes("coingecko") ? "coingecko" : "" });
      const response = await fetch(`/api/entities/search?${params.toString()}`, { cache: "no-store" });
      const payload = await response.json() as { results?: EntitySearchResult[]; retrievedAt?: string } & ApiFailure;
      if (!response.ok) throw new Error(payload.error?.message ?? "Search failed.");
      setResults(Array.isArray(payload.results) ? payload.results : []);
      setRetrievedAt(payload.retrievedAt ?? null);
      if (!payload.results?.length) setError(enabledSources.includes("coingecko") ? "No matching assets were returned by the provider." : "CoinGecko is disabled in your saved source preferences.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Search failed. Retry.");
    } finally {
      setBusy(null);
    }
  }

  async function runResearch() {
    if (!selected) return;
    setBusy("research");
    setError("");
    setSnapshot(null);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coinId: selected.id, sourceIds: readEnabledSourceIds().filter(id => id === "coingecko") })
      });
      const payload = await response.json() as ResearchSnapshot & ApiFailure;
      if (!response.ok) throw new Error(payload.error?.message ?? "Snapshot request failed.");
      setSnapshot(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Snapshot request failed. Retry.");
    } finally {
      setBusy(null);
    }
  }

  return <section className="discover-workspace">
    <div className="discover-intro panel">
      <div className="panel-kicker"><span className="live-indicator muted"/> PROVIDER-POWERED DISCOVERY</div>
      <h2>{mode === "Research" ? "Start a sourced research snapshot" : "Find a digital asset"}</h2>
      <p>Search CoinGecko&apos;s asset directory, select the exact asset, then retrieve a timestamped provider snapshot. This does not run the full NEXORA multi-agent investigation.</p>
      <form className="discover-search" onSubmit={search}>
        <Search size={17}/>
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by project name or ticker (e.g. Bitcoin)" aria-label="Search crypto asset" minLength={2} maxLength={80}/>
        <button className="button-primary" type="submit" disabled={busy !== null}>{busy === "search" ? <LoaderCircle size={15} className="spin"/> : <Search size={15}/>} Search assets</button>
      </form>
      <div className="provider-footnote"><Database size={13}/> Provider: CoinGecko Demo API <span>·</span> Read-only <span>·</span> No trading or wallet access</div>
    </div>

    {error && <div className="discover-error" role="alert"><ShieldAlert size={16}/><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error">Dismiss</button></div>}

    {results.length > 0 && <div className="panel discover-results">
      <div className="panel-header"><div><div className="panel-kicker">SEARCH RESULTS</div><h2>Choose the matching asset</h2><p>{results.length} matches returned by CoinGecko</p></div><span className="status-pill neutral">Provider response</span></div>
      <div className="entity-results">{results.map(item => <button key={item.id} className={selected?.id === item.id ? "entity-result selected" : "entity-result"} onClick={() => { setSelected(item); setSnapshot(null); }}>
        <span className="entity-token">{item.symbol.slice(0,1)}</span>
        <span className="entity-main"><b>{item.name}</b><small>{item.symbol} · ID: {item.id}</small></span>
        <span className="entity-rank">{item.marketCapRank ? `Rank #${item.marketCapRank}` : "Rank unavailable"}</span>
        <ArrowRight size={15}/>
      </button>)}</div>
      {retrievedAt && <div className="panel-footer"><span>Retrieved {formatDate(retrievedAt)}</span><span>Source: CoinGecko Search</span></div>}
      {selected && <div className="selected-entity"><div><b>{selected.name} ({selected.symbol})</b><small>Selected provider ID: {selected.id}. Verify the identity before continuing.</small></div><button className="button-primary" onClick={runResearch} disabled={busy !== null}>{busy === "research" ? <LoaderCircle size={15} className="spin"/> : <RotateCw size={15}/>} Retrieve snapshot</button></div>}
    </div>}

    {snapshot && <div className="panel snapshot-panel">
      <div className="snapshot-heading"><div><div className="panel-kicker">PROVIDER SNAPSHOT · {snapshot.runId.slice(0,8).toUpperCase()}</div><h2>{snapshot.entity.name} <span>({snapshot.entity.symbol})</span></h2><p>Retrieved {formatDate(snapshot.generatedAt)}</p></div><span className="status-pill warning">Provider data · Unverified</span></div>
      <div className="snapshot-metrics">
        <div><small>PRICE · USD</small><b>{formatNumber(snapshot.market.priceUsd, true)}</b></div>
        <div><small>MARKET CAP · USD</small><b>{formatNumber(snapshot.market.marketCapUsd, true)}</b></div>
        <div><small>24H VOLUME · USD</small><b>{formatNumber(snapshot.market.volume24hUsd, true)}</b></div>
        <div><small>24H CHANGE</small><b>{snapshot.market.priceChange24hPct === null ? "Not reported" : `${snapshot.market.priceChange24hPct.toFixed(2)}%`}</b></div>
      </div>
      <div className="snapshot-meta"><span><Clock3 size={13}/> Provider last updated: {formatDate(snapshot.market.providerUpdatedAt)}</span>{snapshot.entity.homepage && <a href={snapshot.entity.homepage} target="_blank" rel="noreferrer">Official website <ExternalLink size={12}/></a>}</div>
      <div className="snapshot-section"><div className="panel-kicker">EVIDENCE LEDGER · {snapshot.evidence.length} PROVIDER-REPORTED OBSERVATIONS</div>
        {snapshot.evidence.length ? <div className="evidence-list">{snapshot.evidence.map(item => <div className="evidence-row" key={item.id}><div><b>{item.claim}</b><small>Event/update: {formatDate(item.eventAt)} · Observed: {formatDate(item.observedAt)}</small></div><strong>{item.value}</strong><a href={item.sourceUrl} target="_blank" rel="noreferrer">Source <ExternalLink size={11}/></a></div>)}</div> : <p className="empty-evidence">The provider returned no numeric market observations for this asset.</p>}
      </div>
      <div className="ai-synthesis-panel">
        <div className="panel-kicker">NEXORA AI · EVIDENCE-CONSTRAINED SYNTHESIS</div>
        {snapshot.aiSynthesis.status === "GENERATED" ? <>
          <div className="ai-synthesis-meta">Model: {snapshot.aiSynthesis.model} · Interpretation only, not independent verification</div>
          <p className="ai-synthesis-summary">{snapshot.aiSynthesis.synthesis.executiveSummary}</p>
          {snapshot.aiSynthesis.synthesis.findings.length > 0 && <div className="ai-synthesis-group"><b>Evidence-linked findings</b>
            {snapshot.aiSynthesis.synthesis.findings.map((finding, index) => <div className="ai-finding" key={index}>
              <span className="ai-finding-kind">{finding.kind}</span><p>{finding.statement}</p>
              <small>Evidence: {finding.evidenceIds.map(id => {
                const evidence = snapshot.evidence.find(item => item.id === id);
                return evidence ? <a key={id} href={evidence.sourceUrl} target="_blank" rel="noreferrer">{id}</a> : <span key={id}>{id}</span>;
              }).reduce<React.ReactNode[]>((items, item, index) => index ? [...items, " · ", item] : [item], [])}</small>
            </div>)}
          </div>}
          {snapshot.aiSynthesis.synthesis.counterThesis.length > 0 && <div className="ai-synthesis-group"><b>Counter-evidence / alternative explanations</b>
            {snapshot.aiSynthesis.synthesis.counterThesis.map((item, index) => <div className="ai-finding" key={index}><p>{item.statement}</p><small>Evidence: {item.evidenceIds.join(", ")}</small></div>)}
          </div>}
          {snapshot.aiSynthesis.synthesis.unknowns.length > 0 && <div className="ai-synthesis-group"><b>Unknowns and coverage gaps</b><ul>{snapshot.aiSynthesis.synthesis.unknowns.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
        </> : snapshot.aiSynthesis.status === "NOT_CONFIGURED" ?
          <p className="ai-synthesis-state">AI synthesis is not configured. The provider snapshot and evidence ledger are still available. Configure the server-side model gateway to enable this layer.</p> :
          <p className="ai-synthesis-state">AI synthesis was unavailable ({snapshot.aiSynthesis.reason}). The original provider evidence remains unchanged.</p>}
      </div>
      <div className="assessment-hold"><ShieldAlert size={17}/><div><b>Opportunity and Risk: Not assessed</b><p>A single aggregator snapshot is insufficient for either score. Independent evidence, security and tokenomics checks, and a counter-thesis are still required.</p></div></div>
      <div className="limitations"><b>Scope and limitations</b><ul>{snapshot.limitations.map(item => <li key={item}>{item}</li>)}</ul></div>
      <div className="snapshot-actions"><span>Run status: provider snapshot only</span><button className="button-secondary" onClick={() => { setSnapshot(null); setSelected(null); setResults([]); }}>New search <ArrowRight size={14}/></button></div>
    </div>}

    {!results.length && !snapshot && !busy && !error && <div className="discover-empty"><ThreeDPlaceholder/><b>No search has been run</b><span>Search an asset to begin. Search requires a server-side CoinGecko Demo API key.</span></div>}
  </section>;
}

function ThreeDPlaceholder() {
  return <div className="discover-empty-icon" aria-hidden="true"><Database size={22}/></div>;
}
