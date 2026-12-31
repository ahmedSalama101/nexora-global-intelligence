import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCoinSnapshot, ProviderError } from "@/app/lib/intelligence/coingecko";
import type { ResearchSnapshot } from "@/app/lib/intelligence/types";
import { synthesizeResearch } from "@/app/lib/intelligence/model-gateway";
import { resolveAssetSearchSourceSelection } from "@/app/lib/intelligence/source-runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } }, { status: 400 });
  }

  const coinId = typeof body === "object" && body !== null && "coinId" in body
    ? (body as { coinId?: unknown }).coinId
    : null;
  if (typeof coinId !== "string" || !/^[a-z0-9-]{1,100}$/.test(coinId)) {
    return NextResponse.json({ error: { code: "INVALID_ENTITY_ID", message: "Select a valid CoinGecko asset before starting a snapshot." } }, { status: 400 });
  }

  const requestedSources = typeof body === "object" && body !== null && "sourceIds" in body
    ? (body as { sourceIds?: unknown }).sourceIds
    : null;
  if (requestedSources !== null && (!Array.isArray(requestedSources) || requestedSources.some(item => typeof item !== "string"))) {
    return NextResponse.json({ error: { code: "INVALID_SOURCE_SELECTION", message: "sourceIds must be an array of source IDs." } }, { status: 400 });
  }
  const selection = resolveAssetSearchSourceSelection(requestedSources as string[] | null);
  if (selection.rejected.length > 0) {
    return NextResponse.json({
      error: { code: "UNSUPPORTED_SOURCE_SELECTION", message: "One or more research sources do not have an executable adapter.", sourceIds: selection.rejected }
    }, { status: 400 });
  }
  if (selection.selected.length === 0) {
    return NextResponse.json({ error: { code: "SOURCE_DISABLED", message: "CoinGecko is disabled for this research request; no upstream provider was queried." } }, { status: 409 });
  }

  try {
    const coin = await getCoinSnapshot(coinId);
    const observedAt = new Date().toISOString();
    const sourceUrl = `https://www.coingecko.com/en/coins/${encodeURIComponent(coin.id)}`;
    const values: Array<[string, number | null, string]> = [
      ["Current price (USD)", coin.market.priceUsd, "USD"],
      ["Market capitalization (USD)", coin.market.marketCapUsd, "USD"],
      ["24-hour trading volume (USD)", coin.market.volume24hUsd, "USD"],
      ["Circulating supply", coin.market.circulatingSupply, coin.symbol],
      ["Total supply", coin.market.totalSupply, coin.symbol],
      ["Maximum supply", coin.market.maxSupply, coin.symbol],
      ["24-hour price change", coin.market.priceChange24hPct, "%"]
    ];
    const evidence = values.flatMap(([claim, value, unit], index) => value === null ? [] : [{
      id: `cg-${index + 1}`,
      claim,
      value: `${value} ${unit}`,
      sourceName: "CoinGecko",
      sourceUrl,
      sourceType: "AGGREGATOR" as const,
      verification: "UNVERIFIED" as const,
      eventAt: coin.providerUpdatedAt,
      observedAt
    }]);

    const aiSynthesis = await synthesizeResearch({
      entity: { id: coin.id, name: coin.name, symbol: coin.symbol },
      market: coin.market,
      evidence,
    });

    const result: ResearchSnapshot = {
      runId: randomUUID(),
      status: "PROVIDER_SNAPSHOT_ONLY",
      generatedAt: observedAt,
      entity: {
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        imageUrl: coin.imageUrl,
        homepage: coin.homepage,
        categories: coin.categories
      },
      market: coin.market,
      evidence,
      aiSynthesis,
      assessments: {
        opportunity: null,
        risk: null,
        reason: "INSUFFICIENT_INDEPENDENT_EVIDENCE"
      },
      limitations: [
        "This is a single-provider market and metadata snapshot, not a full NEXORA research run.",
        "AI synthesis, when available, is constrained to this response evidence and is not independent verification.",
        "CoinGecko is an aggregator; these observations are provider-reported and remain unverified until independently corroborated.",
        "No on-chain, security, tokenomics, governance, team, or counter-thesis investigation has been performed.",
        "Opportunity and Risk scores are intentionally withheld; the two dimensions must be assessed independently.",
        "This request is not persisted. Durable research history requires the database and authenticated workspace layer."
      ]
    };

    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ProviderError) {
      return NextResponse.json({
        error: { code: error.code, message: error.message, providerStatus: error.code === "NOT_CONFIGURED" ? "NOT_CONFIGURED" : "DEGRADED" }
      }, { status: error.status });
    }
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Research snapshot failed unexpectedly." } }, { status: 500 });
  }
}
