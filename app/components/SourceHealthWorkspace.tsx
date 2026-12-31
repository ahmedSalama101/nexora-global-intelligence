"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";

type ProbeState = "HEALTHY" | "DEGRADED" | "UNAVAILABLE" | "NOT_CHECKED";
interface Probe {
  sourceId: string;
  sourceName: string;
  state: ProbeState;
  reason: string;
  latencyMs: number | null;
  checkedAt: string;
}
interface HealthResponse {
  generatedAt: string;
  summary: Record<ProbeState, number>;
  probes: Probe[];
}

const stateLabels: Record<ProbeState, string> = {
  HEALTHY: "Healthy",
  DEGRADED: "Degraded",
  UNAVAILABLE: "Unavailable",
  NOT_CHECKED: "Not configured"
};

export default function SourceHealthWorkspace() {
  const [data, setData] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/sources/health", { cache: "no-store" });
      if (!response.ok) throw new Error("Live source health could not be retrieved.");
      const payload = await response.json() as HealthResponse;
      if (!Array.isArray(payload.probes) || !payload.summary) {
        throw new Error("The source health response was invalid.");
      }
      setData(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Source health check failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <article className="panel source-health-card">
      <div className="source-health-heading">
        <div>
          <div className="panel-kicker"><Activity size={12}/> LIVE SOURCE HEALTH</div>
          <h2>Provider status</h2>
          <p>Read-only endpoint probes · runtime snapshot</p>
        </div>
        <button className="source-health-refresh" onClick={() => void refresh()} disabled={loading}>
          <RefreshCw size={13} className={loading ? "source-health-spinning" : ""}/>
          {loading ? "Checking" : "Refresh"}
        </button>
      </div>
      {data && (
        <div className="source-health-summary" aria-label="Source health summary">
          <span><b>{data.summary.HEALTHY}</b> Healthy</span>
          <span><b>{data.summary.DEGRADED}</b> Degraded</span>
          <span><b>{data.summary.UNAVAILABLE}</b> Down</span>
          <span><b>{data.summary.NOT_CHECKED}</b> Not checked</span>
        </div>
      )}
      {error && <p className="source-health-error" role="alert">{error}</p>}
      {!data && !error && <p className="source-health-loading">Checking implemented provider endpoints…</p>}
      {data && (
        <div className="source-health-list" aria-live="polite">
          {data.probes.map(probe => (
            <div className="source-health-row" key={probe.sourceId}>
              <span className={`source-health-dot ${probe.state.toLowerCase()}`}/>
              <div className="source-health-source">
                <b>{probe.sourceName}</b>
                <small>{probe.reason}</small>
              </div>
              <span className={`source-health-state ${probe.state.toLowerCase()}`}>{stateLabels[probe.state]}</span>
              <span className="source-health-latency">{probe.latencyMs === null ? "—" : `${probe.latencyMs} ms`}</span>
            </div>
          ))}
        </div>
      )}
      <div className="source-health-foot">
        <span>{data ? `Checked ${new Date(data.generatedAt).toLocaleTimeString()}` : "No health snapshot yet"}</span>
        <span>Not historical uptime</span>
      </div>
    </article>
  );
}
