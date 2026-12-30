import { NextRequest, NextResponse } from "next/server";
import { getIndependentMarketSnapshot } from "@/app/lib/intelligence/exchange-markets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rawSymbol = request.nextUrl.searchParams.get("symbol") ?? "BTC";
  const symbol = rawSymbol.trim().toUpperCase();

  if (!/^[A-Z0-9]{2,15}$/.test(symbol)) {
    return NextResponse.json({
      error: { code: "INVALID_SYMBOL", message: "Symbol must contain 2–15 letters or numbers." }
    }, { status: 400 });
  }

  const snapshot = await getIndependentMarketSnapshot(symbol);
  if (snapshot.successfulSources === 0) {
    return NextResponse.json({
      ...snapshot,
      error: { code: "ALL_VENUES_UNAVAILABLE", message: "No exchange returned a valid market observation." }
    }, {
      status: 502,
      headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" }
    });
  }

  return NextResponse.json(snapshot, {
    headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" }
  });
}
