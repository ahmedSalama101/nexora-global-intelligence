import type { IntelligenceDomain } from "./source-catalog";

export type IntelligenceAgentRole =
  | "DISCOVERY"
  | "ENTITY_RESOLUTION"
  | "MARKET_STRUCTURE"
  | "ONCHAIN"
  | "DEFI_FUNDAMENTALS"
  | "TOKENOMICS"
  | "SECURITY"
  | "GOVERNANCE_DEVELOPMENT"
  | "NEWS_SOCIAL"
  | "REGULATORY_INSTITUTIONAL"
  | "CORRELATION"
  | "VERIFICATION"
  | "RED_TEAM"
  | "SYNTHESIS"
  | "DISTRIBUTION"
  | "EDITORIAL";

export type IntelligenceTaskStatus =
  | "PENDING"
  | "READY"
  | "RUNNING"
  | "SUCCEEDED"
  | "PARTIAL"
  | "FAILED"
  | "SKIPPED";

export interface IntelligenceTask {
  id: string;
  runId: string;
  role: IntelligenceAgentRole;
  status: IntelligenceTaskStatus;
  dependsOn: string[];
  inputEvidenceIds: string[];
  requiredDomains: IntelligenceDomain[];
}

export interface IntelligencePlan {
  runId: string;
  createdAt: string;
  tasks: IntelligenceTask[];
  executionMode: "PLAN_ONLY";
}

export interface AgentClaimProposal {
  statement: string;
  entityIds: string[];
  supportingEvidenceIds: string[];
  contradictingEvidenceIds: string[];
  uncertainty: string[];
  proposedStatus:
    | "UNVERIFIED"
    | "PARTIALLY_VERIFIED"
    | "DISPUTED"
    | "INSUFFICIENT_EVIDENCE";
}

export interface AgentRelationshipProposal {
  fromEntityId: string;
  toEntityId: string;
  relationshipType: string;
  evidenceIds: string[];
  rationale: string;
  provisional: true;
}

export interface AgentProposal {
  agentRole: IntelligenceAgentRole;
  runId: string;
  model: {
    provider: string;
    modelId: string;
    promptVersion: string;
  };
  claims: AgentClaimProposal[];
  relationships: AgentRelationshipProposal[];
  discoveredEvidenceIds: string[];
  limitations: string[];
  generatedAt: string;
}

const DOMAIN_AGENT: Partial<Record<IntelligenceDomain, IntelligenceAgentRole[]>> = {
  MARKET_DATA: ["MARKET_STRUCTURE"],
  EXCHANGE_MARKETS: ["MARKET_STRUCTURE"],
  DERIVATIVES: ["MARKET_STRUCTURE"],
  ONCHAIN: ["ONCHAIN"],
  DEFI_FUNDAMENTALS: ["DEFI_FUNDAMENTALS"],
  TOKENOMICS: ["TOKENOMICS"],
  SECURITY: ["SECURITY"],
  GOVERNANCE: ["GOVERNANCE_DEVELOPMENT"],
  DEVELOPMENT: ["GOVERNANCE_DEVELOPMENT"],
  NEWS_RESEARCH: ["NEWS_SOCIAL"],
  SOCIAL: ["NEWS_SOCIAL"],
  REGULATION: ["REGULATORY_INSTITUTIONAL"],
  FUNDING_COMPANIES: ["REGULATORY_INSTITUTIONAL"],
  IDENTITY_TEAMS: ["ENTITY_RESOLUTION"],
  INFRASTRUCTURE: ["SECURITY", "ONCHAIN"],
  MACRO: ["MARKET_STRUCTURE", "REGULATORY_INSTITUTIONAL"],
};

const unique = <T,>(items: T[]): T[] => [...new Set(items)];

function task(
  runId: string,
  role: IntelligenceAgentRole,
  dependsOn: string[],
  requiredDomains: IntelligenceDomain[] = [],
): IntelligenceTask {
  return {
    id: `${runId}:${role.toLowerCase().replaceAll("_", "-")}`,
    runId,
    role,
    status: dependsOn.length === 0 ? "READY" : "PENDING",
    dependsOn,
    inputEvidenceIds: [],
    requiredDomains,
  };
}

/**
 * Builds a deterministic execution DAG for a future AI runtime.
 * This function plans work only; it does not call models or claim that agents ran.
 */
export function createIntelligencePlan(input: {
  runId: string;
  domains: IntelligenceDomain[];
  includeEditorial?: boolean;
  createdAt?: string;
}): IntelligencePlan {
  const domains = unique(input.domains);
  const selectedRoles = unique(
    domains.flatMap((domain) => DOMAIN_AGENT[domain] ?? []),
  );
  const tasks: IntelligenceTask[] = [];

  const discovery = task(input.runId, "DISCOVERY", []);
  tasks.push(discovery);

  const entityResolution = task(input.runId, "ENTITY_RESOLUTION", [discovery.id], [
    "IDENTITY_TEAMS",
  ]);
  tasks.push(entityResolution);

  const domainTasks = selectedRoles.map((role) => {
    const roleDomains = domains.filter((domain) =>
      (DOMAIN_AGENT[domain] ?? []).includes(role),
    );
    return task(input.runId, role, [discovery.id, entityResolution.id], roleDomains);
  });
  tasks.push(...domainTasks);

  const correlation = task(
    input.runId,
    "CORRELATION",
    [entityResolution.id, ...domainTasks.map((item) => item.id)],
    domains,
  );
  tasks.push(correlation);

  const verification = task(input.runId, "VERIFICATION", [correlation.id], domains);
  tasks.push(verification);

  const redTeam = task(input.runId, "RED_TEAM", [verification.id], domains);
  tasks.push(redTeam);

  const synthesis = task(input.runId, "SYNTHESIS", [verification.id, redTeam.id], domains);
  tasks.push(synthesis);

  const distribution = task(input.runId, "DISTRIBUTION", [synthesis.id], domains);
  tasks.push(distribution);

  if (input.includeEditorial) {
    tasks.push(task(input.runId, "EDITORIAL", [distribution.id], domains));
  }

  return {
    runId: input.runId,
    createdAt: input.createdAt ?? new Date().toISOString(),
    tasks,
    executionMode: "PLAN_ONLY",
  };
}

/**
 * Rejects model proposals that cite evidence outside the authorized run context.
 * A passing result means references are structurally valid, not that a claim is true.
 */
export function validateAgentProposal(
  proposal: AgentProposal,
  allowedEvidenceIds: ReadonlySet<string>,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const claim of proposal.claims) {
    const citedIds = [
      ...claim.supportingEvidenceIds,
      ...claim.contradictingEvidenceIds,
    ];

    if (citedIds.length === 0) {
      errors.push(`Claim has no evidence references: ${claim.statement}`);
    }

    for (const evidenceId of citedIds) {
      if (!allowedEvidenceIds.has(evidenceId)) {
        errors.push(`Unknown or unauthorized evidence reference: ${evidenceId}`);
      }
    }
  }

  for (const relationship of proposal.relationships) {
    if (relationship.evidenceIds.length === 0) {
      errors.push(
        `Relationship has no evidence references: ${relationship.fromEntityId} -> ${relationship.toEntityId}`,
      );
    }

    for (const evidenceId of relationship.evidenceIds) {
      if (!allowedEvidenceIds.has(evidenceId)) {
        errors.push(`Unknown or unauthorized evidence reference: ${evidenceId}`);
      }
    }
  }

  for (const evidenceId of proposal.discoveredEvidenceIds) {
    if (!allowedEvidenceIds.has(evidenceId)) {
      errors.push(`Discovered evidence was not registered in this run: ${evidenceId}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
