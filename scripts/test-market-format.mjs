import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/format.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { formatMarketMoney } = await import(moduleUrl);

assert.equal(formatMarketMoney(51082.33, "USDT"), "51,082.33 USDT");
assert.equal(formatMarketMoney(51027.5, "USD"), "$51,027.50");
assert.equal(formatMarketMoney(0.00001234, "USDT"), "0.00001234 USDT");
assert.equal(formatMarketMoney(null, "USD"), "Not reported");
assert.equal(formatMarketMoney(Number.NaN, "USD"), "Not reported");
assert.doesNotThrow(() => formatMarketMoney(100, "USDT"));
assert.doesNotThrow(() => formatMarketMoney(100, "USDC"));

process.stdout.write("Market currency formatting tests passed.\\n");
