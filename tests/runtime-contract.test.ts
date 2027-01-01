import test from "node:test";
import assert from "node:assert/strict";
import {movingAverage,rsi,freshness} from "../lib/market-math";
import {assetSchema} from "../lib/validation";
test("moving average uses trailing period",()=>assert.equal(movingAverage([1,2,3,4,5],3),4));
test("RSI rejects insufficient history and handles monotonic gains",()=>{assert.equal(rsi([1,2,3],14),null);assert.equal(rsi(Array.from({length:16},(_,i)=>i+1),14),100);});
test("freshness labels live and stale observations",()=>{const now=new Date("2027-01-01T00:00:00Z");assert.equal(freshness("2026-12-31T23:30:00Z",now),"LIVE");assert.equal(freshness("2026-12-20T00:00:00Z",now),"STALE");});
test("asset requires canonical identity, not ticker alone",()=>{const base={canonicalName:"Example",ticker:"EX",chain:"ethereum",identitySourceUrl:"https://example.org/token",marketProvider:"binance_spot",marketInstrument:"EXUSDT"};assert.equal(assetSchema.safeParse(base).success,false);assert.equal(assetSchema.safeParse({...base,nativeAssetId:"eip155:1/slip44:60"}).success,true);});
test("DeFiLlama lookup requires an EVM contract",()=>{const base={canonicalName:"Example",ticker:"EX",chain:"ethereum",identitySourceUrl:"https://example.org/token",marketProvider:"defillama_price",nativeAssetId:"native:ex"};assert.equal(assetSchema.safeParse(base).success,false);});