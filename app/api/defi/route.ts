import { NextRequest, NextResponse } from "next/server";
import { resolveDefiSourceSelection } from "@/app/lib/intelligence/source-runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BASE_URL = "https://api.llama.fi";
const TIMEOUT_MS = 8_000;

type ProtocolRow = {
  id: string | null;
  name: string;
  symbol: string | null;
  category: string | null;
  chains: string[];
  tvlUsd: number;
  change1dPct: number | null;
  change7dPct: number | null;
};

type ChainRow = {
  name: string;
  chainId: number | null;
  tvlUsd: number;
  tokenSymbol: string | null;
};

function finiteNonNegative(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

async function getJson(path: string): Promise<unknown> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: 60 },
  });
  if (!response.ok) throw new Error(`UPSTREAM_${response.status}`);
  return response.json();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(request: NextRequest) {
  const view = request.nextUrl.searchParams.get("view") ?? "protocols";
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();

  const rawSources = request.nextUrl.searchParams.get("sources");
  const selection = resolveDefiSourceSelection(rawSources === null ? null : rawSources.split(","));
  if (selection.rejected.length > 0) {
    return NextResponse.json({
      error: { code: "UNSUPPORTED_SOURCE_SELECTION", message: "One or more requested DeFi sources do not have an executable adapter.", sourceIds: selection.rejected }
    }, { status: 400 });
  }

  if (view !== "protocols" && view !== "chains") {
    return NextResponse.json(
      { error: { code: "INVALID_VIEW", message: "view must be protocols or chains." } },
      { status: 400 }
    );
  }
  if (query.length > 80 || (query.length === 1)) {
    return NextResponse.json(
      { error: { code: "INVALID_QUERY", message: "Search query must be empty or between 2 and 80 characters." } },
      { status: 400 }
    );
  }
  if (view === "chains" && query) {
    return NextResponse.json(
      { error: { code: "UNSUPPORTED_FILTER", message: "Text search is available for protocols only." } },
      { status: 400 }
    );
  }

  if (selection.selected.length === 0) {
    return NextResponse.json({
      provider: null,
      runtimeSelection: { selectedSourceIds: [], rejectedSourceIds: [] },
      observedAt: new Date().toISOString(),
      view,
      totalMatching: 0,
      results: [],
      limitations: ["No DeFi sources are enabled for this request; no upstream provider was queried."]
    });
  }

  try {
    const observedAt = new Date().toISOString();
    if (view === "protocols") {
      const payload = await getJson("/protocols");
      if (!Array.isArray(payload)) throw new Error("INVALID_UPSTREAM_PAYLOAD");

      const protocols: ProtocolRow[] = payload.flatMap((item): ProtocolRow[] => {
        if (!isRecord(item) || typeof item.name !== "string") return [];
        const tvlUsd = finiteNonNegative(item.tvl);
        if (tvlUsd === null) return [];
        const chains = Array.isArray(item.chains)
          ? item.chains.filter((chain): chain is string => typeof chain === "string")
          : [];
        return [{
          id: typeof item.id === "string" ? item.id : null,
          name: item.name,
          symbol: typeof item.symbol === "string" ? item.symbol : null,
          category: typeof item.category === "string" ? item.category : null,
          chains,
          tvlUsd,
          change1dPct: finiteNumber(item.change_1d),
          change7dPct: finiteNumber(item.change_7d),
        }];
      });

      const filtered = query
        ? protocols.filter((item) =>
            item.name.toLowerCase().includes(query) ||
            (item.symbol?.toLowerCase().includes(query) ?? false) ||
            (item.category?.toLowerCase().includes(query) ?? false)
          )
        : protocols;
      filtered.sort((a, b) => b.tvlUsd - a.tvlUsd);

      return NextResponse.json({
        provider: "DefiLlama",
        runtimeSelection: { selectedSourceIds: selection.selected, rejectedSourceIds: selection.rejected },
        sourceId: "defillama",
        sourceFamily: "defi-analytics-defillama",
        sourceUrl: "https://api.llama.fi/protocols",
        observedAt,
        providerUpdatedAt: null,
        view,
        totalMatching: filtered.length,
        results: filtered.slice(0, 30),
        limitations: [
          "TVL and percentage changes are provider-reported aggregate metrics, not direct proof of contract balances.",
          "Provider publication time is not supplied by this endpoint; observedAt is NEXORA retrieval time only.",
          "DefiLlama is an aggregator and must not be counted as independent confirmation of data it republishes.",
          "Commercial reuse and attribution must be checked against current provider terms before redistribution."
        ]
      }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
    }

    const payload = await getJson("/v2/chains");
    if (!Array.isArray(payload)) throw new Error("INVALID_UPSTREAM_PAYLOAD");
    const results: ChainRow[] = payload.flatMap((item): ChainRow[] => {
      if (!isRecord(item) || typeof item.name !== "string") return [];
      const tvlUsd = finiteNonNegative(item.tvl);
      if (tvlUsd === null) return [];
      return [{
        name: item.name,
        chainId: finiteNumber(item.chainId),
        tvlUsd,
        tokenSymbol: typeof item.tokenSymbol === "string" ? item.tokenSymbol : null,
      }];
    }).sort((a, b) => b.tvlUsd - a.tvlUsd);

    return NextResponse.json({
      provider: "DefiLlama",
      runtimeSelection: { selectedSourceIds: selection.selected, rejectedSourceIds: selection.rejected },
      sourceId: "defillama",
      sourceFamily: "defi-analytics-defillama",
      sourceUrl: "https://api.llama.fi/v2/chains",
      observedAt,
      providerUpdatedAt: null,
      view,
      totalMatching: results.length,
      results,
      limitations: [
        "Chain TVL is provider-reported and may include methodology-specific exclusions or aggregation effects.",
        "Provider publication time is not supplied; observedAt is NEXORA retrieval time only.",
        "This aggregate endpoint does not independently verify individual on-chain balances."
      ]
    }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message.startsWith("UPSTREAM_") ? Number(message.slice(9)) : 502;
    return NextResponse.json({
      error: {
        code: message === "INVALID_UPSTREAM_PAYLOAD" ? "INVALID_PROVIDER_RESPONSE" : "PROVIDER_UNAVAILABLE",
        message: "DefiLlama data could not be retrieved or validated.",
        provider: "DefiLlama"
      }
    }, { status: status >= 400 && status < 600 ? status : 502 });
  }
}
