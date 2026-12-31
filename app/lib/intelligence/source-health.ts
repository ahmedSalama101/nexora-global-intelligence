export type RuntimeProbeState = "HEALTHY" | "DEGRADED" | "UNAVAILABLE" | "NOT_CHECKED";

export interface RuntimeProbeInput {
  ok: boolean;
  status?: number | null;
  latencyMs: number;
  configured?: boolean;
  validPayload: boolean;
}

export interface RuntimeProbeResult {
  state: RuntimeProbeState;
  reason: string;
}

/**
 * Classifies one live provider probe. This is deliberately stateless:
 * callers must not confuse a single request with historical uptime.
 */
export function classifySourceProbe(input: RuntimeProbeInput): RuntimeProbeResult {
  if (input.configured === false) {
    return { state: "NOT_CHECKED", reason: "Required credentials are not configured." };
  }
  if (!Number.isFinite(input.latencyMs) || input.latencyMs < 0) {
    return { state: "UNAVAILABLE", reason: "Probe timing was invalid." };
  }
  if (!input.ok) {
    if (input.status === 429) {
      return { state: "DEGRADED", reason: "Provider rate limit was reached." };
    }
    if (input.status !== null && input.status !== undefined && input.status >= 400 && input.status < 500) {
      return { state: "DEGRADED", reason: `Provider rejected the probe (HTTP ${input.status}).` };
    }
    return { state: "UNAVAILABLE", reason: "Provider endpoint could not be reached successfully." };
  }
  if (!input.validPayload) {
    return { state: "DEGRADED", reason: "Provider responded, but its payload failed schema validation." };
  }
  if (input.latencyMs >= 2500) {
    return { state: "DEGRADED", reason: "Provider responded slowly (2.5 seconds or more)." };
  }
  return { state: "HEALTHY", reason: "Provider endpoint responded with a valid payload." };
}

export function summarizeSourceProbes(states: readonly RuntimeProbeState[]) {
  return states.reduce((summary, state) => {
    summary[state] += 1;
    return summary;
  }, {
    HEALTHY: 0,
    DEGRADED: 0,
    UNAVAILABLE: 0,
    NOT_CHECKED: 0
  });
}
