import assert from "node:assert/strict";
import {
  normalizeBinanceLiquidation,
  normalizeBybitLiquidation,
  normalizeOkxLiquidation
} from "../services/liquidations/normalizer.mjs";

const binance = normalizeBinanceLiquidation({
  e:"forceOrder", E:1798675200000,
  o:{ s:"BTCUSDT", S:"SELL", q:"2", p:"99000", ap:"99100", z:"1.5", T:1798675199000, st:1 }
});
assert.equal(binance.length,1);
assert.equal(binance[0].symbol,"BTC");
assert.equal(binance[0].liquidationSide,"LONG");
assert.equal(binance[0].quantity,1.5);
assert.equal(binance[0].quantityUnit,"BASE_ASSET");
assert.equal(binance[0].priceType,"AVERAGE_EXECUTION_PRICE");
assert.equal(binance[0].notionalUsd,148650);
assert.equal(normalizeBinanceLiquidation({e:"forceOrder",o:{s:"BTCUSDT",S:"SELL",z:"1",ap:"1",T:1798675199000,st:2}}).length,0);

const bybit = normalizeBybitLiquidation({
  topic:"allLiquidation.BTCUSDT",ts:1798675200000,
  data:[{T:1798675199000,s:"BTCUSDT",S:"Buy",v:"3",p:"99000"}]
});
assert.equal(bybit.length,1);
assert.equal(bybit[0].liquidationSide,"LONG");
assert.equal(bybit[0].quantityUnit,"PROVIDER_SIZE");
assert.equal(bybit[0].priceType,"BANKRUPTCY_PRICE");
assert.equal(bybit[0].notionalUsd,null);

const okx = normalizeOkxLiquidation({
  arg:{channel:"liquidation-orders",instType:"SWAP"},
  data:[{instId:"BTC-USDT-SWAP",details:[
    {side:"buy",posSide:"short",sz:"12",bkPx:"98800",ts:"1798675199000"}
  ]}]
});
assert.equal(okx.length,1);
assert.equal(okx[0].symbol,"BTC");
assert.equal(okx[0].liquidationSide,"SHORT");
assert.equal(okx[0].quantityUnit,"CONTRACTS");
assert.equal(okx[0].priceType,"BANKRUPTCY_PRICE");
assert.equal(okx[0].notionalUsd,null);
assert.equal(normalizeOkxLiquidation({arg:{channel:"trades"},data:[]}).length,0);

assert.match(binance[0].eventKey,/^[0-9a-f]{64}$/);
assert.equal(normalizeBinanceLiquidation({
  e:"forceOrder",E:1798675200000,
  o:{s:"BTCUSDT",S:"SELL",q:"2",p:"99000",ap:"99100",z:"1.5",T:1798675199000,st:1}
})[0].eventKey,binance[0].eventKey);
process.stdout.write("Liquidation normalization tests passed: provider mapping, units, timestamps, filtering and deterministic deduplication.\n");
