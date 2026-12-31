import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/source-runtime.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { resolveMarketVenueSelection, resolveDefiSourceSelection, resolveAssetSearchSourceSelection } = await import(moduleUrl);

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

const marketSource = await readFile(new URL("../app/lib/intelligence/exchange-markets.ts", import.meta.url), "utf8");
const marketCompiled = ts.transpileModule(marketSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const marketModuleUrl = `data:text/javascript;base64,${Buffer.from(marketCompiled).toString("base64")}`;
const { parseDexScreenerPairs } = await import(marketModuleUrl);
const dexResult = parseDexScreenerPairs({
  pairs: [
    { baseToken: { symbol: "ETH" }, quoteToken: { symbol: "USDC" }, priceUsd: "2500", volume: { h24: 120000 }, liquidity: { usd: 10000 }, priceChange: { h24: 2.5 }, url: "https://dexscreener.com/ethereum/pool-low" },
    { baseToken: { symbol: "ETH" }, quoteToken: { symbol: "WETH" }, priceUsd: "2510", volume: { h24: 300000 }, liquidity: { usd: 50000 }, priceChange: { h24: 3.1 }, url: "https://dexscreener.com/ethereum/pool-high" },
    { baseToken: { symbol: "BTC" }, quoteToken: { symbol: "USDC" }, priceUsd: "90000", liquidity: { usd: 999999 } }
  ]
}, "ETH", "2026-12-31T00:00:00.000Z");
assert.equal(dexResult.status, "OK");
assert.equal(dexResult.observation?.sourceId, "dexscreener");
assert.equal(dexResult.observation?.sourceKind, "AGGREGATOR");
assert.equal(dexResult.observation?.lastPrice, 2510);
assert.equal(dexResult.observation?.volume24hQuote, 300000);
assert.equal(dexResult.observation?.quoteCurrency, "USD");
assert.equal(dexResult.observation?.sourceUrl, "https://dexscreener.com/ethereum/pool-high");

const noMatch = parseDexScreenerPairs({ pairs: [{ baseToken: { symbol: "BTC" }, priceUsd: "90000" }] }, "ETH", "2026-12-31T00:00:00.000Z");
assert.equal(noMatch.status, "ERROR");
const malformed = parseDexScreenerPairs({ pairs: "not-an-array" }, "ETH", "2026-12-31T00:00:00.000Z");
assert.equal(malformed.status, "ERROR");

assert.deepEqual(resolveAssetSearchSourceSelection(), { selected: ["coingecko"], rejected: [] });
assert.deepEqual(resolveAssetSearchSourceSelection(["CoinGecko", "coingecko"]), { selected: ["coingecko"], rejected: [] });
assert.deepEqual(resolveAssetSearchSourceSelection([]), { selected: [], rejected: [] });
assert.deepEqual(resolveAssetSearchSourceSelection(["coingecko", "coinmarketcap", "tradingview"]), {
  selected: ["coingecko"], rejected: ["coinmarketcap", "tradingview"]
});
