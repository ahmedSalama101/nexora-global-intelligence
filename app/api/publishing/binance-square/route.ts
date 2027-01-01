import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BINANCE_PUBLISH_URL = "https://www.binance.com/bapi/composite/v1/public/pgc/openApi/content/add";
const MAX_BODY_CHARS = 30_000;

function safeTokenMatch(provided: string, expected: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function GET() {
  return NextResponse.json({
    provider: "BINANCE_SQUARE",
    mode: "SERVER_ENVIRONMENT",
    configured: Boolean(process.env.BINANCE_SQUARE_OPENAPI_KEY && process.env.NEXORA_PUBLISHING_TOKEN),
    apiKeyConfigured: Boolean(process.env.BINANCE_SQUARE_OPENAPI_KEY),
    accessTokenConfigured: Boolean(process.env.NEXORA_PUBLISHING_TOKEN),
    supportedContent: ["TEXT_POST", "ARTICLE_WITHOUT_COVER"],
    mediaPublishing: "NOT_IMPLEMENTED",
    status: process.env.BINANCE_SQUARE_OPENAPI_KEY && process.env.NEXORA_PUBLISHING_TOKEN ? "READY_FOR_AUTHORIZED_REQUESTS" : "SERVER_CONFIGURATION_REQUIRED",
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const expectedToken = process.env.NEXORA_PUBLISHING_TOKEN;
  const apiKey = process.env.BINANCE_SQUARE_OPENAPI_KEY;
  if (!expectedToken || !apiKey) {
    return NextResponse.json({ error: { code: "PUBLISHING_NOT_CONFIGURED", message: "Add BINANCE_SQUARE_OPENAPI_KEY and NEXORA_PUBLISHING_TOKEN to the server environment." } }, { status: 503 });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const providedToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!providedToken || !safeTokenMatch(providedToken, expectedToken)) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Valid publishing access token required." } }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: { code: "INVALID_PAYLOAD", message: "Expected a JSON object." } }, { status: 400 });
  }
  const input = payload as Record<string, unknown>;
  const text = typeof input.text === "string" ? input.text.trim() : "";
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (input.confirmed !== true) {
    return NextResponse.json({ error: { code: "HUMAN_APPROVAL_REQUIRED", message: "Set confirmed=true after reviewing the content." } }, { status: 400 });
  }
  if (!text || text.length > MAX_BODY_CHARS) {
    return NextResponse.json({ error: { code: "INVALID_TEXT", message: `Text must contain 1–${MAX_BODY_CHARS} characters.` } }, { status: 400 });
  }
  if (title.length > 120) {
    return NextResponse.json({ error: { code: "INVALID_TITLE", message: "Article title must be 120 characters or fewer." } }, { status: 400 });
  }

  const body: Record<string, unknown> = { contentType: title ? 2 : 1, bodyTextOnly: text };
  if (title) body.title = title;

  try {
    const response = await fetch(BINANCE_PUBLISH_URL, {
      method: "POST",
      headers: {
        "X-Square-OpenAPI-Key": apiKey,
        "Content-Type": "application/json",
        clienttype: "binanceSkill",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25_000),
      cache: "no-store",
    });

    if (response.status === 504) {
      return NextResponse.json({
        status: "SUBMISSION_STATUS_UNKNOWN",
        message: "Binance returned HTTP 504 after the publish request. The post may have been submitted; check Square before retrying to avoid a duplicate.",
        retryable: false,
        postId: null,
        shareLink: null,
      }, { status: 202, headers: { "Cache-Control": "no-store" } });
    }

    const raw = await response.text();
    let result: { code?: string; message?: string; data?: { id?: string | number; shareLink?: string } };
    try {
      result = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: { code: "BINANCE_INVALID_RESPONSE", message: `Binance returned a non-JSON response (HTTP ${response.status}).` } }, { status: 502 });
    }
    if (!response.ok || result.code !== "000000") {
      return NextResponse.json({
        error: {
          code: result.code ?? "BINANCE_HTTP_ERROR",
          message: result.message ?? `Binance rejected the request (HTTP ${response.status}).`,
        },
      }, { status: 502 });
    }

    return NextResponse.json({
      status: "PUBLISHED",
      postId: result.data?.id ?? null,
      shareLink: result.data?.shareLink ?? null,
      contentType: title ? "ARTICLE" : "TEXT_POST",
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json({
      error: {
        code: timedOut ? "BINANCE_TIMEOUT_STATUS_UNKNOWN" : "BINANCE_REQUEST_FAILED",
        message: timedOut
          ? "The request timed out. Check Binance Square before retrying because the post may have been submitted."
          : "Could not complete the Binance Square request.",
      },
      retryable: false,
    }, { status: 504 });
  }
}
