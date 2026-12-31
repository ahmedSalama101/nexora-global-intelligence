import { NextRequest, NextResponse } from "next/server";
import { getDerivativesSnapshot, type DerivativesVenueId } from "@/app/lib/intelligence/derivatives-markets";
import { resolveDerivativesSourceSelection } from "@/app/lib/intelligence/source-runtime";
import { normalizeAssetTicker } from "@/app/lib/intelligence/market-symbol";
import { getRecentLiquidationFeed } from "@/app/lib/intelligence/liquidation-store";
import { linkLiquidationsToDerivatives } from "@/app/lib/intelligence/liquidation-context";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const validation = normalizeAssetTicker(request.nextUrl.searchParams.get("symbol") ?? "");
  if (!validation.symbol) {
    return NextResponse.json({ error: { code: "INVALID_SYMBOL", message: validation.error ?? "Enter a valid asset ticker." } }, { status: 400 });
  }
  const raw = request.nextUrl.searchParams.get("sources");
  const selection = resolveDerivativesSourceSelection(raw === null ? null : raw.split(","));
  if (selection.rejected.length) {
    return NextResponse.json({ error: { code: "UNSUPPORTED_SOURCES", message: "One or more selected sources do not have an executable derivatives adapter.", sources: selection.rejected } }, { status: 400 });
  }
  const snapshot = await getDerivativesSnapshot(validation.symbol, selection.selected as DerivativesVenueId[]);
  let liquidationFeed;
  try {
    liquidationFeed = await getRecentLiquidationFeed(validation.symbol, 100);
  } catch {
    liquidationFeed = { status: "STORAGE_UNAVAILABLE", events: [], latestEventAt: null, limitation: "Liquidation storage could not be queried. Check DATABASE_URL, migration 0003 and database connectivity." };
  }
  const liquidationContext = linkLiquidationsToDerivatives(liquidationFeed.events, snapshot.venues.flatMap(venue => venue.observation ? [venue.observation] : []));
  const response = { ...snapshot, liquidationFeed, liquidationContext, runtimeSelection: { selectedSourceIds: selection.selected, rejectedSourceIds: selection.rejected } };
  if (selection.selected.length && snapshot.successfulSources === 0) {
    return NextResponse.json({ ...response, error: { code: "ALL_DERIVATIVES_UNAVAILABLE", message: "No enabled derivatives source returned a valid observation." } }, { status: 502 });
  }
  return NextResponse.json(response, { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" } });
}
