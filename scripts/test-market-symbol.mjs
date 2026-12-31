import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/market-symbol.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { normalizeAssetTicker } = await import(moduleUrl);

assert.deepEqual(normalizeAssetTicker(" btc "), { symbol: "BTC", error: null });
assert.deepEqual(normalizeAssetTicker("eth"), { symbol: "ETH", error: null });
assert.equal(normalizeAssetTicker("BTCUSDT").symbol, null);
assert.match(normalizeAssetTicker("BTCUSDT").error, /base asset ticker only/);
assert.equal(normalizeAssetTicker("ETHUSD").symbol, null);
assert.equal(normalizeAssetTicker("ETHUSDC").symbol, null);
assert.equal(normalizeAssetTicker("A").symbol, null);
assert.equal(normalizeAssetTicker("BTC/USDT").symbol, null);
assert.deepEqual(normalizeAssetTicker("TUSD"), { symbol: "TUSD", error: null });

process.stdout.write("Market asset ticker validation tests passed.\\n");
