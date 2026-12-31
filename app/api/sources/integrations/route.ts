import { NextResponse } from "next/server";
import { getSourceIntegrationReadiness } from "@/app/lib/intelligence/source-credentials";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const readiness = getSourceIntegrationReadiness();
  return NextResponse.json({
    ...readiness,
    security: {
      secretValuesExposed: false,
      configurationMethod: "SERVER_ENVIRONMENT_ONLY",
      warning: "This read-only readiness summary is not an authenticated secret-management interface. Never submit credentials from a public browser session."
    }
  }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
