import { NextRequest, NextResponse } from "next/server";
import { ProviderError, searchCoins } from "@/app/lib/intelligence/coingecko";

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

  try {
    const results = await searchCoins(query);
    return NextResponse.json({
      provider: "CoinGecko",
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
