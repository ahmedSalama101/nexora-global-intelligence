import { createHash } from "node:crypto";

const number = value => {
  if (typeof value !== "string" && typeof value !== "number") return null;
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};
const timestamp = value => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? new Date(parsed).toISOString() : null;
};
const baseSymbol = instrument => {
  if (typeof instrument !== "string") return null;
  if (instrument.endsWith("-USDT-SWAP")) return instrument.slice(0, -10);
  if (instrument.endsWith("USDT")) return instrument.slice(0, -4);
  return null;
};
const fingerprint = (sourceId, raw) =>
  createHash("sha256").update(sourceId + ":" + JSON.stringify(raw)).digest("hex");

function event(sourceId, instrument, side, orderSide, quantity, quantityUnit, price, priceType, eventAt, raw, sourceUrl) {
  const symbol = baseSymbol(instrument);
  if (!symbol || !/^[A-Z0-9]{2,15}$/.test(symbol) || !["LONG","SHORT","UNKNOWN"].includes(side)) return null;
  if (quantity === null || price === null || !eventAt) return null;
  return {
    sourceId, eventKey: fingerprint(sourceId, raw), symbol, instrument,
    liquidationSide: side, orderSide, quantity, quantityUnit, price, priceType,
    notionalUsd: quantityUnit === "BASE_ASSET" ? quantity * price : null,
    eventAt, sourceUrl, rawPayload: raw
  };
}

export function normalizeBinanceLiquidation(message) {
  const payload = message?.data ?? message;
  if (payload?.e !== "forceOrder" || !payload.o) return [];
  const order = payload.o;
  // Current merged USD-M/COIN-M streams identify contract family with st.
  if (order.st !== undefined && Number(order.st) !== 1) return [];
  const instrument = String(order.s ?? "");
  const side = String(order.S ?? "").toUpperCase() === "SELL" ? "LONG"
    : String(order.S ?? "").toUpperCase() === "BUY" ? "SHORT" : "UNKNOWN";
  const quantity = number(order.z) ?? number(order.l) ?? number(order.q);
  const price = number(order.ap) ?? number(order.p);
  const item = event("binance-derivatives", instrument, side, String(order.S ?? "").toUpperCase(),
    quantity, "BASE_ASSET", price, "AVERAGE_EXECUTION_PRICE", timestamp(order.T ?? payload.E), payload,
    "https://developers.binance.com/en/docs/catalog/core-trading-derivatives-trading-usd-s-m-futures/api/ws-streams/market");
  return item ? [item] : [];
}

export function normalizeBybitLiquidation(message) {
  if (!String(message?.topic ?? "").startsWith("allLiquidation.")) return [];
  const items = Array.isArray(message.data) ? message.data : [message.data];
  return items.flatMap(raw => {
    if (!raw || typeof raw !== "object") return [];
    const positionSide = String(raw.S ?? "").toUpperCase();
    const side = positionSide === "BUY" ? "LONG" : positionSide === "SELL" ? "SHORT" : "UNKNOWN";
    const item = event("bybit-derivatives", String(raw.s ?? ""), side, positionSide,
      number(raw.v), "PROVIDER_SIZE", number(raw.p), "BANKRUPTCY_PRICE", timestamp(raw.T ?? message.ts), raw,
      "https://bybit-exchange.github.io/docs/v5/websocket/public/all-liquidation");
    return item ? [item] : [];
  });
}

export function normalizeOkxLiquidation(message) {
  if (message?.arg?.channel !== "liquidation-orders" || !Array.isArray(message.data)) return [];
  return message.data.flatMap(group => {
    if (!Array.isArray(group?.details)) return [];
    return group.details.flatMap(raw => {
      const posSide = String(raw.posSide ?? "").toLowerCase();
      const side = posSide === "long" || posSide === "short" ? posSide.toUpperCase() : "UNKNOWN";
      const item = event("okx-derivatives", String(group.instId ?? ""), side,
        String(raw.side ?? "").toUpperCase(), number(raw.sz), "CONTRACTS",
        number(raw.bkPx), "BANKRUPTCY_PRICE", timestamp(raw.ts), { instrument: group.instId, detail: raw },
        "https://www.okx.com/docs-v5/en/");
      return item ? [item] : [];
    });
  });
}
