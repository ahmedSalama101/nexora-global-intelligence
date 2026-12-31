"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { KeyRound, RefreshCw, ShieldCheck, ExternalLink } from "lucide-react";

type SourceCredential = {
  sourceId: string;
  sourceName: string;
  accessState: string;
  envName: string;
  credentialConfigured: boolean;
  integrationStatus: string;
  note: string;
};
type Readiness = {
  generatedAt: string;
  summary: { credentialRequired: number; credentialsConfigured: number; credentialsMissing: number; adaptersImplemented: number };
  sources: SourceCredential[];
};

const accessLabels: Record<string, string> = {
  PUBLIC_KEY_REQUIRED: "API key",
  PAID_PLAN_REQUIRED: "Paid access",
  USER_AUTH_REQUIRED: "User authorization",
  PRIVATE_PERMISSION_REQUIRED: "Private permission"
};

export default function SourceIntegrationsWorkspace() {
  const [data, setData] = useState<Readiness | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showMissingOnly, setShowMissingOnly] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/sources/integrations", { cache: "no-store" });
      if (!response.ok) throw new Error("Integration readiness could not be loaded.");
      const payload = await response.json() as Readiness;
      if (!Array.isArray(payload.sources) || !payload.summary) throw new Error("Invalid integration readiness response.");
      setData(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Integration status check failed.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  const visible = useMemo(() => (data?.sources ?? []).filter(source => {
    const matches = !query || source.sourceName.toLowerCase().includes(query.toLowerCase()) || source.sourceId.includes(query.toLowerCase());
    return matches && (!showMissingOnly || !source.credentialConfigured);
  }), [data, query, showMissingOnly]);

  return <section className="panel integrations-panel">
    <div className="source-health-heading">
      <div><div className="panel-kicker"><KeyRound size={12}/> SOURCE INTEGRATIONS</div><h2>Provider credentials</h2><p>Credential readiness across sources that require keys, paid access, or authorization.</p></div>
      <button className="source-health-refresh" onClick={() => void refresh()} disabled={loading}><RefreshCw size={13} className={loading ? "source-health-spinning" : ""}/>{loading ? "Checking" : "Refresh"}</button>
    </div>
    {data && <div className="integration-summary">
      <div><b>{data.summary.credentialsConfigured}/{data.summary.credentialRequired}</b><span>Credentials configured</span></div>
      <div><b>{data.summary.credentialsMissing}</b><span>Still required</span></div>
      <div><b>{data.summary.adaptersImplemented}</b><span>Adapters implemented</span></div>
    </div>}
    <div className="integration-security-note"><ShieldCheck size={16}/><span>Secret values are never returned to the browser. Add credentials only as server-side environment variables in the deployment or local secret store.</span></div>
    <div className="integration-controls"><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search providers…" aria-label="Search providers"/><label><input type="checkbox" checked={showMissingOnly} onChange={event => setShowMissingOnly(event.target.checked)}/> Show missing only</label></div>
    {error && <p className="source-health-error" role="alert">{error}</p>}
    {!data && !error && <p className="source-health-loading">Checking server-side configuration…</p>}
    {data && <div className="integration-list">{visible.map(source => <div className="integration-row" key={source.sourceId}>
      <div className="integration-provider"><b>{source.sourceName}</b><small>{source.sourceId} · {accessLabels[source.accessState] ?? source.accessState}</small></div>
      <code>{source.envName}</code>
      <span className={source.credentialConfigured ? "integration-configured" : "integration-missing"}>{source.credentialConfigured ? "Configured" : "Missing"}</span>
      <small className="integration-note">{source.note}</small>
      <span className={source.integrationStatus === "ADAPTER_EXISTS" ? "integration-configured" : "integration-pending"}>{source.integrationStatus === "ADAPTER_EXISTS" ? "Adapter ready" : "Adapter pending"}</span>
    </div>)}</div>}
    {data && <div className="source-health-foot"><span>{visible.length} of {data.sources.length} credentialed providers</span><span>Readiness ≠ connected adapter</span></div>}
    <p className="integration-footer">API keys are provider-issued. Paid subscriptions, OAuth scopes, regional availability, and commercial licensing must be verified separately. <a href="https://vercel.com/docs/projects/environment-variables" target="_blank" rel="noreferrer">Vercel environment variables <ExternalLink size={11}/></a></p>
  </section>;
}
