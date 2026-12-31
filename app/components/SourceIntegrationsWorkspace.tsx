"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Download, ExternalLink, KeyRound, RefreshCw, Search, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

type Source = {
  id: string;
  name: string;
  canonicalUrl: string;
  documentationUrl?: string;
  domains: string[];
  dataTypes: string[];
  accessState: string;
  integrationStatus: string;
  commercialUse: string;
  accessRequirements: string[];
  integrationNote: string;
  adapterId?: string;
};
type Catalog = { generatedAt: string; summary: { total: number; adaptersImplemented: number }; sources: Source[] };
type SavedSettings = { enabled: string[]; updatedAt: string };

const STORAGE_KEY = "nexora.source-settings.v1";
const ACCESS_LABELS: Record<string, string> = {
  PUBLIC_NO_AUTH: "Public · no key",
  PUBLIC_KEY_REQUIRED: "API key",
  PAID_PLAN_REQUIRED: "Paid plan / key",
  USER_AUTH_REQUIRED: "User authorization",
  PRIVATE_PERMISSION_REQUIRED: "Private access",
  NETWORK_RESTRICTED: "Network restricted",
  RATE_LIMITED: "Rate limited",
  TEMPORARILY_UNAVAILABLE: "Temporarily unavailable",
  ENDPOINT_UNKNOWN: "Access needs review",
  LICENSE_REVIEW_REQUIRED: "License review",
  DISCONTINUED: "Discontinued"
};
const DOMAIN_LABELS: Record<string, string> = {
  MARKET_DATA: "Market data", EXCHANGE_MARKETS: "Exchanges", DERIVATIVES: "Derivatives",
  ONCHAIN: "On-chain", DEFI_FUNDAMENTALS: "DeFi", TOKENOMICS: "Tokenomics",
  SECURITY: "Security", GOVERNANCE: "Governance", DEVELOPMENT: "Development",
  NEWS_RESEARCH: "News & research", SOCIAL: "Social", REGULATION: "Regulation",
  FUNDING_COMPANIES: "Funding", IDENTITY_TEAMS: "Teams & identity",
  INFRASTRUCTURE: "Infrastructure", MACRO: "Macro"
};
const credentialNeeded = (state: string) => ["PUBLIC_KEY_REQUIRED", "PAID_PLAN_REQUIRED"].includes(state);
const envNameFor = (id: string) => id === "coingecko" ? "COINGECKO_DEMO_API_KEY" : `NEXORA_SOURCE_${id.replace(/-/g, "_").toUpperCase()}_CREDENTIAL`;

export default function SourceIntegrationsWorkspace() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [enabled, setEnabled] = useState<Set<string>>(new Set(["coingecko","binance-spot","coinbase-exchange","kraken","dexscreener","okx","bybit","bitstamp","kucoin","gateio","binance-derivatives","bybit-derivatives","okx-derivatives","defillama"]));
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("ALL");
  const [access, setAccess] = useState("ALL");
  const [showEnabledOnly, setShowEnabledOnly] = useState(false);
  const [showCredentialFields, setShowCredentialFields] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/sources", { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load the source catalogue.");
      const payload = await response.json() as Catalog;
      if (!Array.isArray(payload.sources)) throw new Error("The source catalogue response is invalid.");
      setCatalog(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Source catalogue request failed.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedSettings;
      if (Array.isArray(parsed.enabled)) setEnabled(new Set(parsed.enabled));
      if (parsed.updatedAt) setSavedAt(parsed.updatedAt);
    } catch { setNotice("Saved source preferences could not be read; current session defaults are active."); }
  }, []);

  const sources = catalog?.sources ?? [];
  const visible = useMemo(() => sources.filter(source => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || [source.name, source.id, ...source.domains, ...source.dataTypes].join(" ").toLowerCase().includes(q);
    const matchesDomain = domain === "ALL" || source.domains.includes(domain);
    const matchesAccess = access === "ALL" || source.accessState === access;
    const matchesEnabled = !showEnabledOnly || enabled.has(source.id);
    return matchesQuery && matchesDomain && matchesAccess && matchesEnabled;
  }), [sources, query, domain, access, showEnabledOnly, enabled]);

  const enabledCount = enabled.size;
  const enabledSources = sources.filter(source => enabled.has(source.id));
  const credentialCount = enabledSources.filter(source => credentialNeeded(source.accessState)).length;
  const adapterCount = enabledSources.filter(source => source.integrationStatus === "ADAPTER_EXISTS").length;

  function toggleSource(id: string) {
    setEnabled(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function savePreferences() {
    const timestamp = new Date().toISOString();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ enabled: [...enabled], updatedAt: timestamp }));
      setSavedAt(timestamp); setNotice("Your source selection was saved in this browser. API secrets are not stored.");
    } catch { setNotice("Browser storage is unavailable. Your selections remain active for this session."); }
  }
  function exportConfiguration() {
    const envLines = enabledSources.filter(source => credentialNeeded(source.accessState)).map(source => `# ${source.name}\n${envNameFor(source.id)}=${(credentials[source.id] ?? "").replace(/\r?\n/g, "")}`);
    const missing = enabledSources.filter(source => credentialNeeded(source.accessState) && !(credentials[source.id] ?? "").trim());
    const enabledConfig = {
      version: 1,
      generatedAt: new Date().toISOString(),
      enabledSourceIds: [...enabled],
      sources: enabledSources.map(source => ({ id: source.id, name: source.name, accessState: source.accessState, integrationStatus: source.integrationStatus }))
    };
    const files = [
      { name: "nexora-sources.env", body: `# NEXORA provider credentials. Add values in your server-side secret manager.\n# Do not commit this file or expose secrets to the browser.\n\n${envLines.join("\n\n")}\n` },
      { name: "nexora-sources.json", body: JSON.stringify(enabledConfig, null, 2) }
    ];
    for (const file of files) {
      const blob = new Blob([file.body], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = file.name; anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
    setNotice(`Configuration exported. ${missing.length} selected provider credential(s) are blank. Import the environment values into the server secret manager; the downloaded files do not activate adapters by themselves.`);
  }
  function clearCredentials() { setCredentials({}); setNotice("Credential fields cleared from this page session."); }

  return <section className="integrations-workspace">
    <div className="integrations-hero panel">
      <div className="integrations-hero-copy">
        <div className="panel-kicker"><KeyRound size={13}/> INTEGRATION CONTROL CENTER</div>
        <h2>Choose your intelligence sources</h2>
        <p>Enable only the providers your workspace needs. Skip the rest without affecting other source categories.</p>
      </div>
      <div className="integration-hero-mark"><SlidersHorizontal size={27}/></div>
      <div className="integration-metrics">
        <div><b>{sources.length || "—"}</b><span>Catalogued sources</span></div>
        <div><b>{enabledCount}</b><span>Selected by you</span></div>
        <div><b>{adapterCount}</b><span>Existing adapters selected</span></div>
        <div><b>{credentialCount}</b><span>Selected sources needing credentials</span></div>
      </div>
    </div>

    <div className="integration-actionbar panel">
      <div className="integration-action-copy"><b>Workspace source selection</b><span>{savedAt ? `Last saved ${new Date(savedAt).toLocaleString()}` : "Not saved in this browser yet"}</span></div>
      <div className="integration-actions">
        <button className="source-health-refresh" onClick={() => void refresh()} disabled={loading}><RefreshCw size={13} className={loading ? "source-health-spinning" : ""}/>{loading ? "Loading" : "Refresh"}</button>
        <button className="integration-save" onClick={savePreferences}><Check size={14}/> Save selection</button>
        <button className="integration-export" onClick={exportConfiguration}><Download size={14}/> Export setup</button>
      </div>
    </div>

    <div className="integration-security-note"><ShieldCheck size={17}/><span><b>Credential safety:</b> keys typed here stay in page memory and are not sent to NEXORA or saved in browser storage. Export creates a local configuration file. For live server-side connections, credentials must be added to a secure server secret store; this beta does not yet have per-user encrypted secret storage. Saved source selections are sent with supported Market, DeFi, Discover and Research requests and enforced by their request-level adapter allowlists. Sources outside these implemented runtime paths remain selection/export metadata only; authenticated workspace-wide scheduling is not yet configured.</span></div>
    {notice && <div className="integration-notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
    {error && <p className="source-health-error" role="alert">{error}</p>}

    <div className="integration-catalog panel">
      <div className="integration-catalog-heading">
        <div><div className="panel-kicker">SOURCE CATALOGUE</div><h3>Provider directory</h3><p>Filter by capability, access method, or provider name.</p></div>
        <span className="integration-catalog-count">{visible.length} / {sources.length}</span>
      </div>
      <div className="integration-filters">
        <label className="integration-search"><Search size={15}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search sources, assets, data types…"/></label>
        <select value={domain} onChange={event => setDomain(event.target.value)} aria-label="Filter by domain">
          <option value="ALL">All domains</option>{Object.entries(DOMAIN_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select value={access} onChange={event => setAccess(event.target.value)} aria-label="Filter by access type">
          <option value="ALL">All access types</option>{Object.entries(ACCESS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <label className="integration-check"><input type="checkbox" checked={showEnabledOnly} onChange={event => setShowEnabledOnly(event.target.checked)}/> Selected only</label>
      </div>

      <div className="integration-bulk-actions">
        <button onClick={() => setEnabled(new Set(sources.filter(source => !["DISCONTINUED","TEMPORARILY_UNAVAILABLE"].includes(source.accessState)).map(source => source.id)))}>Select all listed</button>
        <button onClick={() => setEnabled(new Set())}>Clear all</button>
        <button onClick={() => setShowCredentialFields(value => !value)}>{showCredentialFields ? "Hide" : "Show"} credential fields <ChevronDown size={12}/></button>
        <button onClick={clearCredentials}>Clear entered keys</button>
      </div>

      {!catalog && !error && <p className="source-health-loading">Loading source catalogue…</p>}
      <div className="integration-source-list">
        {visible.map(source => {
          const isEnabled = enabled.has(source.id);
          const needsCredential = credentialNeeded(source.accessState);
          const isAdapter = source.integrationStatus === "ADAPTER_EXISTS";
          return <article className={`integration-source ${isEnabled ? "is-enabled" : ""}`} key={source.id}>
            <div className="integration-source-main">
              <button className={`integration-toggle ${isEnabled ? "on" : ""}`} onClick={() => toggleSource(source.id)} aria-pressed={isEnabled} aria-label={`${isEnabled ? "Disable" : "Enable"} ${source.name}`}><span/></button>
              <div className="integration-source-info">
                <div className="integration-source-title"><b>{source.name}</b><span className={`integration-state ${isEnabled ? "selected" : ""}`}>{isEnabled ? "SELECTED" : "SKIPPED"}</span></div>
                <div className="integration-source-meta"><span>{source.domains.slice(0, 3).map(domainName => DOMAIN_LABELS[domainName] ?? domainName).join(" · ")}</span><span>{ACCESS_LABELS[source.accessState] ?? source.accessState}</span><span className={isAdapter ? "adapter-ready" : "adapter-pending"}>{isAdapter ? "Adapter implemented" : "Not connected yet"}</span></div>
                <p>{source.integrationNote}</p>
                {isEnabled && needsCredential && showCredentialFields && <div className="integration-key-entry">
                  <label>{source.name} API credential</label>
                  <input type="password" autoComplete="new-password" spellCheck={false} value={credentials[source.id] ?? ""} onChange={event => setCredentials(current => ({ ...current, [source.id]: event.target.value }))} placeholder={`Paste provider-issued key · ${envNameFor(source.id)}`}/>
                  <small>Credential is held only in this page session until you export the setup file.</small>
                </div>}
                {isEnabled && source.accessState === "USER_AUTH_REQUIRED" && <div className="integration-access-note">This provider may require OAuth or account authorization. A copied API token alone may not complete setup.</div>}
                {isEnabled && source.accessState === "LICENSE_REVIEW_REQUIRED" && <div className="integration-access-note">Review provider licensing and redistribution terms before enabling this source in a commercial workflow.</div>}
              </div>
              <a className="integration-provider-link" href={source.documentationUrl || source.canonicalUrl} target="_blank" rel="noreferrer" aria-label={`Open ${source.name} documentation`}><ExternalLink size={14}/></a>
            </div>
          </article>;
        })}
        {catalog && visible.length === 0 && <div className="integration-empty">No providers match these filters.</div>}
      </div>
      <div className="integration-bottom-note"><span>Catalogue presence does not mean the provider is connected. Only {sources.filter(source => source.integrationStatus === "ADAPTER_EXISTS").length} sources currently have implemented adapters.</span><span>Disabled sources are excluded from your exported selection.</span></div>
    </div>
  </section>;
}
