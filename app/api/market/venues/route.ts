import { NextRequest, NextResponse } from "next/server";
import { getIndependentMarketSnapshot } from "@/app/lib/intelligence/exchange-markets";
import { correlateEvidence } from "@/app/lib/intelligence/evidence-correlation";
import { normalizeAssetTicker } from "@/app/lib/intelligence/market-symbol";
import { resolveMarketVenueSelection } from "@/app/lib/intelligence/source-runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rawSymbol = request.nextUrl.searchParams.get("symbol") ?? "BTC";
  const validation = normalizeAssetTicker(rawSymbol);
  if (!validation.symbol) {
    return NextResponse.json({
      error: { code: "INVALID_SYMBOL", message: validation.error ?? "Invalid asset ticker." }
    }, { status: 400 });
  }
  const symbol = validation.symbol;
  const rawSources = request.nextUrl.searchParams.get("sources");
  const selection = resolveMarketVenueSelection(rawSources === null ? null : rawSources.split(","));
  if (selection.rejected.length > 0) {
    return NextResponse.json({
      error: { code: "UNSUPPORTED_SOURCE_SELECTION", message: "One or more requested sources do not have an executable market adapter.", sourceIds: selection.rejected }
    }, { status: 400 });
  }

  const snapshot = await getIndependentMarketSnapshot(symbol, selection.selected);
  const runtimeSelection = { selectedSourceIds: selection.selected, rejectedSourceIds: selection.rejected };
  const observations = snapshot.venues.flatMap(({ observation }) => {
    if (!observation) return [];
    const item = observation;
    const evidence = [{
      id: `${item.sourceId}:${item.symbol}:${item.quoteCurrency}:last-price`,
      claimKey: `market.${item.symbol}.last-price.${item.quoteCurrency}`,
      value: String(item.lastPrice),
      numericValue: item.lastPrice,
      unit: item.quoteCurrency,
      sourceId: item.sourceId,
      sourceFamily: item.sourceFamily,
      upstreamSourceIds: [],
      sourceUrl: item.sourceUrl,
      observedAt: item.observedAt,
      eventAt: item.providerUpdatedAt,
      kind: "OBSERVATION" as const,
      entityId: item.symbol,
    }];
    return evidence;
  });
  const correlation = correlateEvidence(observations, {
    now: snapshot.generatedAt,
    freshnessMsByClaim: {},
    numericConflictRelativePct: 0.5,
    numericConflictAbsolute: 0.000001,
  });

  const response = { ...snapshot, runtimeSelection, evidenceCorrelation: correlation };
  if (selection.selected.length > 0 && snapshot.successfulSources === 0) {
    return NextResponse.json({
      ...response,
      error: { code: "ALL_VENUES_UNAVAILABLE", message: "No enabled market source returned a valid observation." }
    }, {
      status: 502,
      headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" }
    });
  }

  return NextResponse.json(response, {
    headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" }
  });
}
