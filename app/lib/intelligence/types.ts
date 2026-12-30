export type VerificationStatus =
  | "VERIFIED"
  | "PARTIALLY_VERIFIED"
  | "UNVERIFIED"
  | "DISPUTED"
  | "FALSE"
  | "STALE";

export type ProviderStatus = "CONNECTED" | "NOT_CONFIGURED" | "DEGRADED";

export interface EntitySearchResult {
  id: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  marketCapRank: number | null;
  provider: "CoinGecko";
}

export interface EvidenceRecord {
  id: string;
  claim: string;
  value: string;
  sourceName: string;
  sourceUrl: string;
  sourceType: "AGGREGATOR";
  verification: VerificationStatus;
  eventAt: string | null;
  observedAt: string;
}

export interface MarketSnapshot {
  priceUsd: number | null;
  marketCapUsd: number | null;
  volume24hUsd: number | null;
  circulatingSupply: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  priceChange24hPct: number | null;
  providerUpdatedAt: string | null;
}

export interface ResearchSnapshot {
  runId: string;
  status: "PROVIDER_SNAPSHOT_ONLY";
  generatedAt: string;
  entity: {
    id: string;
    name: string;
    symbol: string;
    imageUrl: string | null;
    homepage: string | null;
    categories: string[];
  };
  market: MarketSnapshot;
  evidence: EvidenceRecord[];
  assessments: {
    opportunity: null;
    risk: null;
    reason: "INSUFFICIENT_INDEPENDENT_EVIDENCE";
  };
  aiSynthesis:
    | {
        status: "GENERATED";
        provider: "OPENAI_COMPATIBLE";
        model: string;
        synthesis: {
          executiveSummary: string;
          findings: Array<{
            statement: string;
            evidenceIds: string[];
            kind: "OBSERVATION" | "INTERPRETATION";
          }>;
          counterThesis: Array<{ statement: string; evidenceIds: string[] }>;
          unknowns: string[];
        };
      }
    | { status: "NOT_CONFIGURED"; reason: string }
    | { status: "FAILED"; reason: "UPSTREAM_ERROR" | "INVALID_MODEL_OUTPUT" | "TIMEOUT" | "NO_EVIDENCE" };
  limitations: string[];
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    providerStatus?: ProviderStatus;
  };
}
