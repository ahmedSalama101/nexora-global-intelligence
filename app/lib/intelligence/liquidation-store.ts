import { Pool } from "pg";

export type LiquidationFeedEvent = {
  id: string;
  sourceId: string;
  symbol: string;
  instrument: string;
  liquidationSide: "LONG" | "SHORT" | "UNKNOWN";
  orderSide: string;
  quantity: number;
  quantityUnit: string;
  price: number;
  priceType: string;
  notionalUsd: number | null;
  eventAt: string;
  observedAt: string;
};

let pool: Pool | null = null;
function database(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!pool) pool = new Pool({
    connectionString, max: 4,
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
  });
  return pool;
}

export async function getRecentLiquidationFeed(symbol: string, limit = 100) {
  const db = database();
  if (!db) return {
    status: "STORAGE_NOT_CONFIGURED" as const, events: [] as LiquidationFeedEvent[],
    latestEventAt: null, collectors: [], limitation: "DATABASE_URL is not configured. Apply migration 0003 and run the separate liquidation worker to persist public events."
  };
  const result = await db.query(
    `SELECT id,source_id,symbol,instrument,liquidation_side,order_side,quantity,quantity_unit,
            price,price_type,notional_usd,event_at,observed_at
       FROM market_liquidation_events
      WHERE symbol = $1 AND event_at >= now() - interval '24 hours'
      ORDER BY event_at DESC LIMIT $2`,
    [symbol, Math.max(1, Math.min(200, Math.floor(limit)))]
  );
  const collectorResult = await db.query("SELECT source_id,state,last_connected_at,last_message_at,updated_at,detail FROM market_liquidation_collector_status ORDER BY source_id");
  const events = result.rows.map(row => ({
    id: String(row.id), sourceId: row.source_id, symbol: row.symbol, instrument: row.instrument,
    liquidationSide: row.liquidation_side, orderSide: row.order_side,
    quantity: Number(row.quantity), quantityUnit: row.quantity_unit, price: Number(row.price), priceType: row.price_type,
    notionalUsd: row.notional_usd === null ? null : Number(row.notional_usd),
    eventAt: new Date(row.event_at).toISOString(), observedAt: new Date(row.observed_at).toISOString()
  })) as LiquidationFeedEvent[];
  const collectors = collectorResult.rows.map(row => ({
    sourceId: row.source_id, state: row.state,
    lastConnectedAt: row.last_connected_at ? new Date(row.last_connected_at).toISOString() : null,
    lastMessageAt: row.last_message_at ? new Date(row.last_message_at).toISOString() : null,
    updatedAt: new Date(row.updated_at).toISOString(), detail: row.detail
  }));
  return {
    status: events.length ? "EVENTS_AVAILABLE" as const : "NO_RECENT_EVENTS" as const,
    events, collectors, latestEventAt: events[0]?.eventAt ?? null,
    limitation: "This is a partial public-feed observation set, not total market liquidations. Binance publishes only the largest order per symbol per 1,000 ms; Bybit and OKX have different coverage. Contract-size units are not cross-venue comparable."
  };
}
