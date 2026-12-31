import { NextRequest, NextResponse } from "next/server";
import { ProviderError, searchCoins } from "@/app/lib/intelligence/coingecko";
import { resolveAssetSearchSourceSelection } from "@/app/lib/intelligence/source-runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 || query.length > 80) {
    return NextResponse.json(
      { error: { code: "INVALID_QUERY", message: "Enter between 2 and 80 characters." } },
      { status: 400 }
    );
  }

  const rawSources = request.nextUrl.searchParams.get("sources");
  const selection = resolveAssetSearchSourceSelection(rawSources === null ? null : rawSources.split(","));
  if (selection.rejected.length > 0) {
    return NextResponse.json({
      error: { code: "UNSUPPORTED_SOURCE_SELECTION", message: "One or more asset-search sources do not have an executable adapter.", sourceIds: selection.rejected }
    }, { status: 400 });
  }
  if (selection.selected.length === 0) {
    return NextResponse.json({
      provider: null,
      runtimeSelection: { selectedSourceIds: [], rejectedSourceIds: [] },
      retrievedAt: new Date().toISOString(),
      results: [],
      limitations: ["CoinGecko is disabled for this request; no upstream provider was queried."]
    }, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const results = await searchCoins(query);
    return NextResponse.json({
      provider: "CoinGecko",
      runtimeSelection: { selectedSourceIds: selection.selected, rejectedSourceIds: selection.rejected },
      retrievedAt: new Date().toISOString(),
      results
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ProviderError) {
      return NextResponse.json({
        error: { code: error.code, message: error.message, providerStatus: error.code === "NOT_CONFIGURED" ? "NOT_CONFIGURED" : "DEGRADED" }
      }, { status: error.status });
    }
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Entity search failed unexpectedly." } },
      { status: 500 }
    );
  }
}
