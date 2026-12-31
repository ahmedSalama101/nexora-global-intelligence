import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/liquidation-context.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const url = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { linkLiquidationsToDerivatives } = await import(url);
const events = [
  { id:"evt-1", symbol:"BTC", instrument:"BTCUSDT", sourceId:"bybit-derivatives", eventAt:"2026-12-31T12:00:00.000Z" },
  { id:"evt-2", symbol:"ETH", instrument:"ETHUSDT", sourceId:"okx-derivatives", eventAt:"2026-12-31T12:00:00.000Z" }
];
const observations = [
  { sourceId:"binance-derivatives", instrument:"BTCUSDT", observedAt:"2026-12-31T12:02:00.000Z", fundingRate:0.0001, openInterestUsd:1000000, markPrice:90000, indexPrice:89900 },
  { sourceId:"okx-derivatives", instrument:"BTC-USDT-SWAP", observedAt:"2026-12-31T12:08:00.000Z", fundingRate:0.0002, openInterestUsd:1100000, markPrice:90100, indexPrice:90000 }
];
const links = linkLiquidationsToDerivatives(events, observations);
assert.equal(links.length,1);
assert.equal(links[0].eventId,"evt-1");
assert.equal(links[0].observationSourceId,"binance-derivatives");
assert.equal(links[0].timeDeltaMs,120000);
assert.equal(links[0].interpretation,"TEMPORAL_CONTEXT_ONLY");
assert.throws(() => linkLiquidationsToDerivatives(events,observations,-1));
process.stdout.write("Liquidation context tests passed: exact asset matching, time window and non-causal labeling.\n");
