/**
 * Deterministic, provenance-preserving evidence correlation.
 *
 * This module never deletes or rewrites observations. It groups exact duplicates,
 * detects material numeric disagreement, and counts independent source families
 * only after upstream lineage has been considered.
 */
export type EvidenceKind = "OBSERVATION" | "INTERPRETATION" | "HYPOTHESIS";

export interface CorrelationEvidence {
  id: string;
  claimKey: string;
  value: string;
  numericValue?: number | null;
  unit?: string | null;
  sourceId: string;
  sourceFamily: string;
  upstreamSourceIds?: string[];
  sourceUrl: string;
  observedAt: string;
  eventAt?: string | null;
  kind?: EvidenceKind;
  entityId?: string;
}

export interface CorrelationPolicy {
  freshnessMsByClaim: Record<string, number>;
  numericConflictRelativePct: number;
  numericConflictAbsolute: number;
  now: string;
}

export interface DuplicateCluster {
  fingerprint: string;
  evidenceIds: string[];
  sourceIds: string[];
  sourceFamilies: string[];
}

export interface ClaimCorrelation {
  claimKey: string;
  evidenceIds: string[];
  freshEvidenceIds: string[];
  staleEvidenceIds: string[];
  independentSourceFamilies: string[];
  dependentSourceIds: string[];
  duplicateClusters: DuplicateCluster[];
  conflicts: Array<{
    evidenceIds: string[];
    values: number[];
    unit: string | null;
    relativeSpreadPct: number;
  }>;
  status: "INSUFFICIENT_EVIDENCE" | "SINGLE_FAMILY" | "CORROBORATED" | "DISPUTED" | "STALE";
}

export interface CorrelationResult {
  generatedAt: string;
  claims: ClaimCorrelation[];
  summary: {
    observations: number;
    claims: number;
    exactDuplicateClusters: number;
    conflictingClaims: number;
    corroboratedClaims: number;
    staleObservations: number;
  };
  limitations: string[];
}

const stableNumber = (value: number): string =>
  Number(value).toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 14 });

function fingerprint(item: CorrelationEvidence): string {
  const value = item.numericValue !== undefined && item.numericValue !== null && Number.isFinite(item.numericValue)
    ? stableNumber(item.numericValue)
    : item.value.trim().toLowerCase().replace(/\s+/g, " ");
  return [item.entityId ?? "", item.claimKey.trim().toLowerCase(), item.unit?.trim().toLowerCase() ?? "", value]
    .join("|");
}

function isFresh(item: CorrelationEvidence, nowMs: number, maxAgeMs: number): boolean {
  const observed = Date.parse(item.observedAt);
  return Number.isFinite(observed) && observed <= nowMs && nowMs - observed <= maxAgeMs;
}

/**
 * Resolve direct and transitive upstream ancestry. A source is not independent
 * when it republishes evidence from a source already represented in the claim.
 */
function lineage(item: CorrelationEvidence, bySource: Map<string, CorrelationEvidence[]>): Set<string> {
  const seen = new Set<string>();
  const queue = [...(item.upstreamSourceIds ?? [])];
  while (queue.length) {
    const sourceId = queue.shift()!;
    if (seen.has(sourceId)) continue;
    seen.add(sourceId);
    for (const ancestor of bySource.get(sourceId) ?? []) {
      for (const parent of ancestor.upstreamSourceIds ?? []) queue.push(parent);
    }
  }
  return seen;
}

function relativeSpread(values: number[]): number {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const midpoint = (Math.abs(max) + Math.abs(min)) / 2;
  return midpoint === 0 ? (max === min ? 0 : 100) : (max - min) / midpoint * 100;
}

export function correlateEvidence(
  observations: readonly CorrelationEvidence[],
  policy: CorrelationPolicy,
): CorrelationResult {
  const nowMs = Date.parse(policy.now);
  if (!Number.isFinite(nowMs)) throw new Error("Correlation policy requires a valid ISO timestamp.");
  if (!Number.isFinite(policy.numericConflictRelativePct) || policy.numericConflictRelativePct < 0 ||
      !Number.isFinite(policy.numericConflictAbsolute) || policy.numericConflictAbsolute < 0) {
    throw new Error("Conflict thresholds must be finite, non-negative numbers.");
  }

  const ids = new Set<string>();
  for (const item of observations) {
    if (!item.id || ids.has(item.id)) throw new Error("Evidence IDs must be non-empty and unique.");
    ids.add(item.id);
    if (!item.claimKey.trim() || !item.sourceId.trim() || !item.sourceFamily.trim()) {
      throw new Error(`Evidence ${item.id} is missing claim or source identity.`);
    }
    if (!Number.isFinite(Date.parse(item.observedAt))) {
      throw new Error(`Evidence ${item.id} has an invalid observedAt timestamp.`);
    }
    if (item.numericValue !== undefined && item.numericValue !== null && !Number.isFinite(item.numericValue)) {
      throw new Error(`Evidence ${item.id} has a non-finite numeric value.`);
    }
  }

  const bySource = new Map<string, CorrelationEvidence[]>();
  for (const item of observations) {
    const group = bySource.get(item.sourceId) ?? [];
    group.push(item);
    bySource.set(item.sourceId, group);
  }

  const claimKeys = [...new Set(observations.map(item => item.claimKey))].sort();
  const claims = claimKeys.map(claimKey => {
    const items = observations.filter(item => item.claimKey === claimKey);
    const maxAge = policy.freshnessMsByClaim[claimKey] ?? 24 * 60 * 60 * 1000;
    const fresh = items.filter(item => isFresh(item, nowMs, maxAge));
    const stale = items.filter(item => !isFresh(item, nowMs, maxAge));

    const clusters = new Map<string, CorrelationEvidence[]>();
    for (const item of items) {
      const key = fingerprint(item);
      const group = clusters.get(key) ?? [];
      group.push(item);
      clusters.set(key, group);
    }
    const duplicateClusters = [...clusters.entries()]
      .filter(([, group]) => group.length > 1)
      .map(([key, group]) => ({
        fingerprint: key,
        evidenceIds: group.map(item => item.id),
        sourceIds: [...new Set(group.map(item => item.sourceId))],
        sourceFamilies: [...new Set(group.map(item => item.sourceFamily))],
      }));

    const representedSources = new Set(items.map(item => item.sourceId));
    const independentFamilies = new Set<string>();
    const dependentSourceIds = new Set<string>();
    // Interpretations and hypotheses can explain evidence, but must never count
    // as independent observations or create a numeric market-data conflict.
    const freshObservations = fresh.filter(item => (item.kind ?? "OBSERVATION") === "OBSERVATION");
    for (const item of freshObservations) {
      const ancestors = lineage(item, bySource);
      // Be conservative: if lineage is declared, do not count the derived
      // publisher as independent even when the upstream source is absent here.
      if (ancestors.size > 0) {
        dependentSourceIds.add(item.sourceId);
      } else {
        independentFamilies.add(item.sourceFamily);
      }
    }

    const numericGroups = new Map<string, CorrelationEvidence[]>();
    for (const item of freshObservations) {
      if (item.numericValue === undefined || item.numericValue === null) continue;
      const key = item.unit?.trim().toLowerCase() ?? "";
      const group = numericGroups.get(key) ?? [];
      group.push(item);
      numericGroups.set(key, group);
    }
    const conflicts = [...numericGroups.values()].flatMap(group => {
      if (group.length < 2) return [];
      const values = group.map(item => item.numericValue!);
      const spread = relativeSpread(values);
      const absolute = Math.max(...values) - Math.min(...values);
      return spread > policy.numericConflictRelativePct && absolute > policy.numericConflictAbsolute
        ? [{ evidenceIds: group.map(item => item.id), values, unit: group[0].unit ?? null, relativeSpreadPct: spread }]
        : [];
    });

    const corroborated = independentFamilies.size >= 2;
    const status: ClaimCorrelation["status"] = conflicts.length
      ? "DISPUTED"
      : fresh.length === 0
        ? "STALE"
        : corroborated
          ? "CORROBORATED"
          : independentFamilies.size === 1
            ? "SINGLE_FAMILY"
            : "INSUFFICIENT_EVIDENCE";

    return {
      claimKey,
      evidenceIds: items.map(item => item.id),
      freshEvidenceIds: fresh.map(item => item.id),
      staleEvidenceIds: stale.map(item => item.id),
      independentSourceFamilies: [...independentFamilies].sort(),
      dependentSourceIds: [...dependentSourceIds].sort(),
      duplicateClusters,
      conflicts,
      status,
    };
  });

  return {
    generatedAt: policy.now,
    claims,
    summary: {
      observations: observations.length,
      claims: claims.length,
      exactDuplicateClusters: claims.reduce((sum, claim) => sum + claim.duplicateClusters.length, 0),
      conflictingClaims: claims.filter(claim => claim.status === "DISPUTED").length,
      corroboratedClaims: claims.filter(claim => claim.status === "CORROBORATED").length,
      staleObservations: claims.reduce((sum, claim) => sum + claim.staleEvidenceIds.length, 0),
    },
    limitations: [
      "Exact duplicate grouping is a deterministic fingerprint, not semantic equivalence detection.",
      "Source-family independence is conservative: any declared upstream lineage blocks independent counting, even when the upstream observation is absent from this batch.",
      "Interpretations and hypotheses are retained in the evidence ledger but never count as independent observations or numeric conflicts.",
      "Numeric conflict detection compares values with the same claim key and unit; claim scope and market-pair comparability must be normalized upstream.",
      "Corroboration means two or more fresh, non-dependent source families; it does not prove a claim true.",
      "This engine does not calculate confidence, opportunity, risk, or investment outcomes.",
    ],
  };
}
