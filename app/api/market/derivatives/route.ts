import { NextRequest, NextResponse } from "next/server";
import { getDerivativesSnapshot, type DerivativesVenueId } from "@/app/lib/intelligence/derivatives-markets";
import { resolveDerivativesSourceSelection } from "@/app/lib/intelligence/source-runtime";
import { normalizeAssetTicker } from "@/app/lib/intelligence/market-symbol";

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
  const response = { ...snapshot, runtimeSelection: { selectedSourceIds: selection.selected, rejectedSourceIds: selection.rejected } };
  if (selection.selected.length && snapshot.successfulSources === 0) {
    return NextResponse.json({ ...response, error: { code: "ALL_DERIVATIVES_UNAVAILABLE", message: "No enabled derivatives source returned a valid observation." } }, { status: 502 });
  }
  return NextResponse.json(response, { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" } });
}
