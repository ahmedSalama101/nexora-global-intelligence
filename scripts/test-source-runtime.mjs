import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/source-runtime.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { resolveMarketVenueSelection, resolveDefiSourceSelection } = await import(moduleUrl);

const defaults = resolveMarketVenueSelection();
assert.deepEqual(defaults.selected, ["binance-spot", "coinbase-exchange", "kraken", "dexscreener"]);
assert.deepEqual(defaults.rejected, []);

const partial = resolveMarketVenueSelection(["kraken", "binance-spot", "kraken"]);
assert.deepEqual(partial.selected, ["kraken", "binance-spot"]);
assert.deepEqual(partial.rejected, []);

const unsupported = resolveMarketVenueSelection(["tradingview", "okx", "not-a-source", ""]);
assert.deepEqual(unsupported.selected, []);
assert.deepEqual(unsupported.rejected, ["tradingview", "okx", "not-a-source"]);

assert.deepEqual(resolveMarketVenueSelection(["dexscreener", "DEXSCREENER"]), { selected: ["dexscreener"], rejected: [] });\nassert.deepEqual(resolveMarketVenueSelection([]), { selected: [], rejected: [] });
assert.deepEqual(resolveMarketVenueSelection(null).selected, defaults.selected);
process.stdout.write("Source runtime selection tests passed.\\n");

const defiDefaults = resolveDefiSourceSelection();
assert.deepEqual(defiDefaults, { selected: ["defillama"], rejected: [] });
assert.deepEqual(resolveDefiSourceSelection(["defillama", "defillama"]), { selected: ["defillama"], rejected: [] });
assert.deepEqual(resolveDefiSourceSelection(["defillama", "tokenterminal", "tradingview"]), {
  selected: ["defillama"], rejected: ["tokenterminal", "tradingview"]
});
assert.deepEqual(resolveDefiSourceSelection([]), { selected: [], rejected: [] });
