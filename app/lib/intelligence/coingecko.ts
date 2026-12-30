import type { EntitySearchResult, MarketSnapshot } from "./types";

const API_BASE = "https://api.coingecko.com/api/v3";

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly code: "NOT_CONFIGURED" | "RATE_LIMITED" | "UPSTREAM_ERROR" | "INVALID_RESPONSE",
    readonly status = 502
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

function apiKey(): string {
  const key = process.env.COINGECKO_DEMO_API_KEY;
  if (!key) {
    throw new ProviderError(
      "CoinGecko is not configured. Add COINGECKO_DEMO_API_KEY to the server environment.",
      "NOT_CONFIGURED",
      503
    );
  }
  return key;
}

async function request<T>(path: string): Promise<T> {
  const key = apiKey();
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { "x-cg-demo-api-key": key, accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(9000)
    });
  } catch {
    throw new ProviderError("CoinGecko could not be reached. Retry later.", "UPSTREAM_ERROR", 502);
  }

  if (response.status === 429) {
    throw new ProviderError("CoinGecko rate limit reached. Retry later.", "RATE_LIMITED", 429);
  }
  if (!response.ok) {
    throw new ProviderError(`CoinGecko returned HTTP ${response.status}.`, "UPSTREAM_ERROR", 502);
  }

  try {
    return await response.json() as T;
  } catch {
    throw new ProviderError("CoinGecko returned an unreadable response.", "INVALID_RESPONSE", 502);
  }
}

function finite(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

interface CoinSearchPayload {
  coins?: Array<{
    id?: string;
    name?: string;
    symbol?: string;
    thumb?: string;
    market_cap_rank?: number | null;
  }>;
}

export async function searchCoins(query: string): Promise<EntitySearchResult[]> {
  const payload = await request<CoinSearchPayload>(`/search?query=${encodeURIComponent(query)}`);
  if (!Array.isArray(payload.coins)) {
    throw new ProviderError("CoinGecko search response did not match the expected schema.", "INVALID_RESPONSE");
  }
  return payload.coins.slice(0, 12).flatMap(coin => {
    if (!coin.id || !coin.name || !coin.symbol) return [];
    return [{
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol.toUpperCase(),
      imageUrl: typeof coin.thumb === "string" ? coin.thumb : null,
      marketCapRank: finite(coin.market_cap_rank),
      provider: "CoinGecko" as const
    }];
  });
}

interface CoinDetailPayload {
  id?: string;
  name?: string;
  symbol?: string;
  image?: { thumb?: string };
  links?: { homepage?: string[] };
  categories?: string[];
  last_updated?: string | null;
  market_data?: {
    current_price?: { usd?: number };
    market_cap?: { usd?: number };
    total_volume?: { usd?: number };
    circulating_supply?: number;
    total_supply?: number | null;
    max_supply?: number | null;
    price_change_percentage_24h?: number | null;
  };
}

export interface CoinDetail {
  id: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  homepage: string | null;
  categories: string[];
  market: MarketSnapshot;
  providerUpdatedAt: string | null;
}

export async function getCoinSnapshot(id: string): Promise<CoinDetail> {
  const payload = await request<CoinDetailPayload>(
    `/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`
  );
  if (!payload.id || !payload.name || !payload.symbol || !payload.market_data) {
    throw new ProviderError("CoinGecko asset response is incomplete.", "INVALID_RESPONSE");
  }
  const market = payload.market_data;
  const updated = payload.last_updated && Number.isFinite(Date.parse(payload.last_updated))
    ? new Date(payload.last_updated).toISOString()
    : null;

  return {
    id: payload.id,
    name: payload.name,
    symbol: payload.symbol.toUpperCase(),
    imageUrl: typeof payload.image?.thumb === "string" ? payload.image.thumb : null,
    homepage: payload.links?.homepage?.find(link => typeof link === "string" && link.startsWith("https://")) ?? null,
    categories: Array.isArray(payload.categories) ? payload.categories.filter((item): item is string => typeof item === "string").slice(0, 8) : [],
    providerUpdatedAt: updated,
    market: {
      priceUsd: finite(market.current_price?.usd),
      marketCapUsd: finite(market.market_cap?.usd),
      volume24hUsd: finite(market.total_volume?.usd),
      circulatingSupply: finite(market.circulating_supply),
      totalSupply: finite(market.total_supply),
      maxSupply: finite(market.max_supply),
      priceChange24hPct: finite(market.price_change_percentage_24h),
      providerUpdatedAt: updated
    }
  };
}
