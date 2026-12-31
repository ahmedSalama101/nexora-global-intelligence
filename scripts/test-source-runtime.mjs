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
assert.deepEqual(defaults.selected, ["binance-spot", "coinbase-exchange", "kraken", "dexscreener", "okx", "bybit", "bitstamp", "kucoin", "gateio"]);
assert.deepEqual(defaults.rejected, []);

const partial = resolveMarketVenueSelection(["kraken", "binance-spot", "kraken"]);
assert.deepEqual(partial.selected, ["kraken", "binance-spot"]);
assert.deepEqual(partial.rejected, []);

const unsupported = resolveMarketVenueSelection(["tradingview", "coinmarketcap", "not-a-source", ""]);
assert.deepEqual(unsupported.selected, []);
assert.deepEqual(unsupported.rejected, ["tradingview", "coinmarketcap", "not-a-source"]);

assert.deepEqual(resolveMarketVenueSelection(["dexscreener", "DEXSCREENER"]), { selected: ["dexscreener"], rejected: [] });
assert.deepEqual(resolveMarketVenueSelection(["okx", "bybit", "bitstamp"]), { selected: ["okx", "bybit", "bitstamp"], rejected: [] });
assert.deepEqual(resolveMarketVenueSelection(["kucoin", "gateio"]), { selected: ["kucoin", "gateio"], rejected: [] });
assert.deepEqual(resolveMarketVenueSelection([]), { selected: [], rejected: [] });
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
const { parseDexScreenerPairs, parseOkxTicker, parseBybitTicker, parseBitstampTicker, parseKucoinTicker, parseGateTicker } = await import(marketModuleUrl);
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

const okxResult = parseOkxTicker({ code: "0", data: [{ instId: "BTC-USDT", last: "100000", open24h: "99000", high24h: "101000", low24h: "98000", vol24h: "12", volCcy24h: "1200000", ts: "1798675200000" }] }, "BTC", "2026-12-31T00:00:00.000Z");
assert.equal(okxResult.status, "OK");
assert.equal(okxResult.observation?.sourceId, "okx");
assert.equal(okxResult.observation?.volume24hBase, 12);
assert.equal(okxResult.observation?.volume24hQuote, 1200000);
assert.equal(okxResult.observation?.priceChange24hPct, 1000 / 99000 * 100);
assert.equal(parseOkxTicker({ code: "0", data: [{ instId: "ETH-USDT", last: "2000" }] }, "BTC", "2026-12-31T00:00:00.000Z").status, "ERROR");

const bybitResult = parseBybitTicker({ retCode: 0, result: { category: "spot", list: [{ symbol: "BTCUSDT", lastPrice: "100000", prevPrice24h: "99000", price24hPcnt: "0.01", highPrice24h: "101000", lowPrice24h: "98000", volume24h: "12", turnover24h: "1200000" }] } }, "BTC", "2026-12-31T00:00:00.000Z");
assert.equal(bybitResult.status, "OK");
assert.equal(bybitResult.observation?.sourceId, "bybit");
assert.equal(bybitResult.observation?.priceChange24hPct, 1);
assert.equal(bybitResult.observation?.volume24hQuote, 1200000);
assert.equal(parseBybitTicker({ retCode: 10001, result: { category: "spot", list: [] } }, "BTC", "2026-12-31T00:00:00.000Z").status, "ERROR");

const bitstampResult = parseBitstampTicker({ last: "100000", open: "99000", high: "101000", low: "98000", volume: "12", timestamp: "1798675200" }, "BTC", "2026-12-31T00:00:00.000Z");
assert.equal(bitstampResult.status, "OK");
assert.equal(bitstampResult.observation?.sourceId, "bitstamp");
assert.equal(bitstampResult.observation?.volume24hBase, 12);
assert.equal(bitstampResult.observation?.quoteCurrency, "USD");

assert.equal(parseBitstampTicker({ error: "unknown pair" }, "BTC", "2026-12-31T00:00:00.000Z").status, "ERROR");

const kucoinResult = parseKucoinTicker({ code: "200000", data: { time: 1798675200000, ticker: [{ symbol: "BTC-USDT", last: "100000", changeRate: "0.01", high: "101000", low: "98000", vol: "12", volValue: "1200000" }] } }, "BTC", "2026-12-31T00:00:00.000Z");
assert.equal(kucoinResult.status, "OK");
assert.equal(kucoinResult.observation?.sourceId, "kucoin");
assert.equal(kucoinResult.observation?.priceChange24hPct, 1);
assert.equal(kucoinResult.observation?.volume24hQuote, 1200000);
assert.equal(parseKucoinTicker({ code: "200000", data: { ticker: [{ symbol: "ETH-USDT", last: "2000" }] } }, "BTC", "2026-12-31T00:00:00.000Z").status, "ERROR");

const gateResult = parseGateTicker([{ currency_pair: "BTC_USDT", last: "100000", change_percentage: "1.2", high_24h: "101000", low_24h: "98000", base_volume: "12", quote_volume: "1200000" }], "BTC", "2026-12-31T00:00:00.000Z");
assert.equal(gateResult.status, "OK");
assert.equal(gateResult.observation?.sourceId, "gateio");
assert.equal(gateResult.observation?.priceChange24hPct, 1.2);
assert.equal(gateResult.observation?.volume24hQuote, 1200000);
assert.equal(parseGateTicker([{ currency_pair: "ETH_USDT", last: "2000" }], "BTC", "2026-12-31T00:00:00.000Z").status, "ERROR");

assert.deepEqual(resolveAssetSearchSourceSelection(), { selected: ["coingecko"], rejected: [] });
assert.deepEqual(resolveAssetSearchSourceSelection(["CoinGecko", "coingecko"]), { selected: ["coingecko"], rejected: [] });
assert.deepEqual(resolveAssetSearchSourceSelection([]), { selected: [], rejected: [] });
assert.deepEqual(resolveAssetSearchSourceSelection(["coingecko", "coinmarketcap", "tradingview"]), {
  selected: ["coingecko"], rejected: ["coinmarketcap", "tradingview"]
});
