import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/derivatives-markets.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const url = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { parseBinanceDerivatives, parseBybitDerivatives, parseOkxDerivatives } = await import(url);
const now = "2026-12-31T00:00:00.000Z";

const binance = parseBinanceDerivatives({
  premium: { symbol: "BTCUSDT", markPrice: "100000", indexPrice: "99950", lastFundingRate: "0.0001", nextFundingTime: 1798675200000, time: 1798675000000 },
  interest: { symbol: "BTCUSDT", openInterest: "12000" },
  funding: [{ symbol: "BTCUSDT", fundingRate: "0.0001", fundingTime: 1798671600000 }],
  fundingInfo: [{ symbol: "BTCUSDT", fundingIntervalHours: 4 }]
}, "BTC", now);
assert.equal(binance.status, "OK");
assert.equal(binance.observation?.openInterestUnit, "BASE_ASSET");
assert.equal(binance.observation?.openInterestUsd, 1200000000);
assert.equal(binance.observation?.fundingRate, 0.0001);
assert.equal(binance.observation?.fundingIntervalHours, 4);
assert.equal(parseBinanceDerivatives({ premium: { symbol: "ETHUSDT", markPrice: "1" }, interest: { symbol: "BTCUSDT" }, funding: [] }, "BTC", now).status, "ERROR");

const bybit = parseBybitDerivatives({
  ticker: { retCode: 0, result: { category: "linear", list: [{ symbol: "BTCUSDT", markPrice: "100000", indexPrice: "99900", fundingRate: "0.0002", nextFundingTime: "1798675200000", updatedTime: "1798675000000" }] } },
  interest: { retCode: 0, result: { symbol: "BTCUSDT", list: [{ openInterest: "11000" }] } },
  funding: { retCode: 0, result: { list: [{ symbol: "BTCUSDT", fundingRate: "0.0002" }] } }
}, "BTC", now);
assert.equal(bybit.status, "OK");
assert.equal(bybit.observation?.openInterestUsd, 1100000000);
assert.equal(bybit.observation?.openInterestUnit, "BASE_ASSET");

const okx = parseOkxDerivatives({
  ticker: { code: "0", data: [{ instId: "BTC-USDT-SWAP", markPx: "100100", ts: "1798675000000" }] },
  interest: { code: "0", data: [{ instId: "BTC-USDT-SWAP", oi: "50000", oiUsd: "5005000000" }] },
  funding: { code: "0", data: [{ instId: "BTC-USDT-SWAP", fundingRate: "0.0003", fundingTime: "1798646400000", nextFundingTime: "1798675200000" }] },
  index: { code: "0", data: [{ instId: "BTC-USDT", idxPx: "100000" }] }
}, "BTC", now);
assert.equal(okx.status, "OK");
assert.equal(okx.observation?.openInterestUnit, "CONTRACTS");
assert.equal(okx.observation?.openInterestUsd, 5005000000);
assert.equal(okx.observation?.indexPrice, 100000);\nassert.equal(okx.observation?.fundingIntervalHours, 8);
assert.equal(parseOkxDerivatives({ ticker: { code: "0", data: [{ instId: "ETH-USDT-SWAP", markPx: "1" }] } }, "BTC", now).status, "ERROR");

const runtimeSource = await readFile(new URL("../app/lib/intelligence/source-runtime.ts", import.meta.url), "utf8");
const runtimeCompiled = ts.transpileModule(runtimeSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const runtimeUrl = `data:text/javascript;base64,${Buffer.from(runtimeCompiled).toString("base64")}`;
const { resolveDerivativesSourceSelection, resolveMarketVenueSelection } = await import(runtimeUrl);
assert.deepEqual(resolveDerivativesSourceSelection(), { selected: ["binance-derivatives", "bybit-derivatives", "okx-derivatives"], rejected: [] });
assert.deepEqual(resolveDerivativesSourceSelection(["okx-derivatives", "binance-spot", "okx-derivatives"]), { selected: ["okx-derivatives"], rejected: ["binance-spot"] });
assert.deepEqual(resolveDerivativesSourceSelection([]), { selected: [], rejected: [] });
assert.deepEqual(resolveMarketVenueSelection(["binance-derivatives"]), { selected: [], rejected: ["binance-derivatives"] });
process.stdout.write("Derivatives adapter tests passed: exact instruments, funding, mark/index and explicit open-interest units.\n");
