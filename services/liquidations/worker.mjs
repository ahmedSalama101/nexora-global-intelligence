import { Pool } from "pg";
import {
  normalizeBinanceLiquidation,
  normalizeBybitLiquidation,
  normalizeOkxLiquidation
} from "./normalizer.mjs";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Apply migration 0003 before starting the liquidation worker.");
}
if (typeof WebSocket === "undefined") {
  throw new Error("Node.js 22+ with the built-in WebSocket client is required.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
});
const symbols = [...new Set((process.env.LIQUIDATION_SYMBOLS ?? "BTCUSDT,ETHUSDT").split(",")
  .map(value => value.trim().toUpperCase()).filter(value => /^[A-Z0-9]{2,20}USDT$/.test(value)))];
if (!symbols.length) throw new Error("LIQUIDATION_SYMBOLS must contain at least one USDT linear symbol.");

let stopping = false;
const sockets = new Set();
const reconnectTimers = new Set();
const heartbeatTimers = new Set();

async function persist(events) {
  for (const item of events) {
    await pool.query(
      `INSERT INTO market_liquidation_events
        (source_id,event_key,symbol,instrument,liquidation_side,order_side,quantity,quantity_unit,price,price_type,notional_usd,event_at,source_url,raw_payload)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb)
       ON CONFLICT (source_id,event_key) DO NOTHING`,
      [item.sourceId,item.eventKey,item.symbol,item.instrument,item.liquidationSide,item.orderSide,
       item.quantity,item.quantityUnit,item.price,item.priceType,item.notionalUsd,item.eventAt,item.sourceUrl,JSON.stringify(item.rawPayload)]
    );
  }
}

async function updateCollector(sourceId, state, detail = null, messageSeen = false) {
  try {
    await pool.query(
      "INSERT INTO market_liquidation_collector_status (source_id,state,last_connected_at,last_message_at,updated_at,detail) VALUES ($1,$2,CASE WHEN $2='CONNECTED' THEN now() ELSE NULL END,CASE WHEN $4 THEN now() ELSE NULL END,now(),$3) ON CONFLICT (source_id) DO UPDATE SET state=EXCLUDED.state,last_connected_at=CASE WHEN EXCLUDED.state='CONNECTED' AND market_liquidation_collector_status.state <> 'CONNECTED' THEN now() ELSE market_liquidation_collector_status.last_connected_at END,last_message_at=CASE WHEN $4 THEN now() ELSE market_liquidation_collector_status.last_message_at END,updated_at=now(),detail=EXCLUDED.detail",
      [sourceId,state,detail,messageSeen]
    );
  } catch (error) {
    process.stderr.write(JSON.stringify({level:"error",event:"collector_status_write_failed",source:sourceId,message:error.message})+"\n");
  }
}
function connect(name, url, subscribe, normalize, heartbeat) {
  let attempt = 0;
  const open = () => {
    if (stopping) return;
    const ws = new WebSocket(url);
    let stableTimer;
    sockets.add(ws);
    ws.addEventListener("open", () => {
      stableTimer = setTimeout(() => { attempt = 0; }, 60_000);
      void updateCollector(name, "CONNECTED", null, false);
      if (subscribe) ws.send(JSON.stringify(subscribe));
      const timer = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          if (heartbeat) ws.send(heartbeat);
          void updateCollector(name, "CONNECTED", null, false);
        }
      }, 20_000);
      heartbeatTimers.add(timer);
      ws.addEventListener("close", () => { clearInterval(timer); heartbeatTimers.delete(timer); }, { once: true });
      process.stdout.write(JSON.stringify({ level:"info",event:"connected",source:name }) + "\n");
    });
    ws.addEventListener("message", message => {
      let payload;
      try { payload = JSON.parse(String(message.data)); }
      catch { return; }
      void updateCollector(name, "CONNECTED", null, true);
      const events = normalize(payload);
      if (events.length) persist(events).catch(error =>
        process.stderr.write(JSON.stringify({ level:"error",source:name,message:error.message }) + "\n"));
    });
    ws.addEventListener("error", () => {
      // The close event owns reconnection; avoid duplicate timers.
      try { ws.close(); } catch {}
    });
    ws.addEventListener("close", () => {
      if (stableTimer) clearTimeout(stableTimer);
      sockets.delete(ws);
      void updateCollector(name, "DISCONNECTED", "WebSocket closed.", false);
      if (stopping) return;
      attempt += 1;
      const delay = Math.min(30_000, 1_000 * (2 ** Math.min(attempt - 1, 5)));
      process.stderr.write(JSON.stringify({ level:"warn",event:"disconnected",source:name,retryMs:delay }) + "\n");
      const timer = setTimeout(() => { reconnectTimers.delete(timer); open(); }, delay);
      reconnectTimers.add(timer);
    }, { once: true });
  };
  open();
}

await pool.query("SELECT 1");
connect("binance-derivatives", "wss://fstream.binance.com/market/ws/!forceOrder@arr",
  null, normalizeBinanceLiquidation, null);
connect("bybit-derivatives", "wss://stream.bybit.com/v5/public/linear",
  { op:"subscribe", args:symbols.map(symbol => `allLiquidation.${symbol}`) },
  normalizeBybitLiquidation, JSON.stringify({ op:"ping" }));
connect("okx-derivatives", "wss://ws.okx.com/ws/v5/public",
  { id:"nexora-liquidations", op:"subscribe", args:[{ channel:"liquidation-orders", instType:"SWAP" }] },
  normalizeOkxLiquidation, "ping");

process.stdout.write(JSON.stringify({ level:"info",event:"worker_started",symbols }) + "\n");

async function shutdown() {
  if (stopping) return;
  stopping = true;
  for (const timer of reconnectTimers) clearTimeout(timer);
  for (const timer of heartbeatTimers) clearInterval(timer);
  for (const ws of sockets) { try { ws.close(); } catch {} }
  await pool.end();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
