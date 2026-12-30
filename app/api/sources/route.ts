import { NextRequest, NextResponse } from "next/server";
import {
  getSourceCatalog,
  getSourceCatalogSummary,
  type IntelligenceDomain,
  type SourceAccessState,
  type SourceIntegrationStatus,
  type SourceHealthState
} from "@/app/lib/intelligence/source-catalog";

const DOMAINS: IntelligenceDomain[] = [
  "MARKET_DATA", "EXCHANGE_MARKETS", "DERIVATIVES", "ONCHAIN",
  "DEFI_FUNDAMENTALS", "TOKENOMICS", "SECURITY", "GOVERNANCE",
  "DEVELOPMENT", "NEWS_RESEARCH", "SOCIAL", "REGULATION",
  "FUNDING_COMPANIES", "IDENTITY_TEAMS", "INFRASTRUCTURE", "MACRO"
];
const INTEGRATION_STATUSES: SourceIntegrationStatus[] = ["ADAPTER_EXISTS", "NOT_INTEGRATED", "PLANNED", "DEPRECATED"];
const HEALTH_STATES: SourceHealthState[] = ["NOT_CHECKED", "HEALTHY", "DEGRADED", "UNAVAILABLE"];
const ACCESS_STATES: SourceAccessState[] = [
  "PUBLIC_NO_AUTH", "PUBLIC_KEY_REQUIRED", "PAID_PLAN_REQUIRED",
  "USER_AUTH_REQUIRED", "PRIVATE_PERMISSION_REQUIRED", "NETWORK_RESTRICTED",
  "RATE_LIMITED", "TEMPORARILY_UNAVAILABLE", "ENDPOINT_UNKNOWN",
  "LICENSE_REVIEW_REQUIRED", "DISCONTINUED"
];

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const domainValue = params.get("domain") ?? undefined;
  const accessValue = params.get("accessState") ?? undefined;
  const integrationValue = params.get("integrationStatus") ?? undefined;
  const healthValue = params.get("healthState") ?? undefined;
  const query = params.get("q") ?? undefined;

  if (domainValue && !DOMAINS.includes(domainValue as IntelligenceDomain)) {
    return NextResponse.json({ error: { code: "INVALID_DOMAIN", message: "Unknown intelligence domain." } }, { status: 400 });
  }
  if (accessValue && !ACCESS_STATES.includes(accessValue as SourceAccessState)) {
    return NextResponse.json({ error: { code: "INVALID_ACCESS_STATE", message: "Unknown source access state." } }, { status: 400 });
  }
  if (integrationValue && !INTEGRATION_STATUSES.includes(integrationValue as SourceIntegrationStatus)) {
    return NextResponse.json({ error: { code: "INVALID_INTEGRATION_STATUS", message: "Unknown integration status." } }, { status: 400 });
  }
  if (healthValue && !HEALTH_STATES.includes(healthValue as SourceHealthState)) {
    return NextResponse.json({ error: { code: "INVALID_HEALTH_STATE", message: "Unknown source health state." } }, { status: 400 });
  }
  if (query && query.length > 100) {
    return NextResponse.json({ error: { code: "QUERY_TOO_LONG", message: "Search query must be 100 characters or fewer." } }, { status: 400 });
  }

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    catalogueVersion: "2026-12-30",
    summary: getSourceCatalogSummary(),
    sources: getSourceCatalog({
      domain: domainValue as IntelligenceDomain | undefined,
      accessState: accessValue as SourceAccessState | undefined,
      integrationStatus: integrationValue as SourceIntegrationStatus | undefined,
      healthState: healthValue as SourceHealthState | undefined,
      query
    }),
    limitations: [
      "Catalogue presence does not mean the source is connected or queried.",
      "Access, pricing, endpoint availability and commercial-use terms can change; verify with the provider before enabling an adapter.",
      "Only a successful runtime health check may mark an adapter CONNECTED.",
      "Aggregators and downstream datasets are not independent corroboration when they share upstream origins."
    ]
  }, {
    headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" }
  });
}
