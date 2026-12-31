import assert from "node:assert/strict";
import { resolveMarketVenueSelection } from "../app/lib/intelligence/source-runtime.ts";

const defaults = resolveMarketVenueSelection();
assert.deepEqual(defaults.selected, ["binance-spot", "coinbase-exchange", "kraken"]);
assert.deepEqual(defaults.rejected, []);

const partial = resolveMarketVenueSelection(["kraken", "binance-spot", "kraken"]);
assert.deepEqual(partial.selected, ["kraken", "binance-spot"]);
assert.deepEqual(partial.rejected, []);

const unsupported = resolveMarketVenueSelection(["tradingview", "okx", "not-a-source", ""]);
assert.deepEqual(unsupported.selected, []);
assert.deepEqual(unsupported.rejected, ["tradingview", "okx", "not-a-source"]);

const empty = resolveMarketVenueSelection([]);
assert.deepEqual(empty, { selected: [], rejected: [] });
assert.deepEqual(resolveMarketVenueSelection(null).selected, defaults.selected);

console.log("Source runtime selection tests passed.");
