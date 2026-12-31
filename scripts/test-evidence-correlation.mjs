import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/evidence-correlation.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { correlateEvidence } = await import(moduleUrl);

const now = "2026-12-31T04:00:00.000Z";
const evidence = [
  { id: "a", claimKey: "btc.price.usd", value: "100", numericValue: 100, unit: "USD", sourceId: "exchange-a", sourceFamily: "venue-a", sourceUrl: "https://a.example", observedAt: "2026-12-31T03:59:00.000Z" },
  { id: "b", claimKey: "btc.price.usd", value: "100", numericValue: 100, unit: "USD", sourceId: "exchange-b", sourceFamily: "venue-b", sourceUrl: "https://b.example", observedAt: "2026-12-31T03:59:00.000Z" },
  { id: "c", claimKey: "btc.price.usd", value: "100", numericValue: 100, unit: "USD", sourceId: "aggregator-c", sourceFamily: "aggregator-c", upstreamSourceIds: ["exchange-a"], sourceUrl: "https://c.example", observedAt: "2026-12-31T03:59:00.000Z" },
];

const basePolicy = {
  now,
  freshnessMsByClaim: { "btc.price.usd": 120_000 },
  numericConflictRelativePct: 0.5,
  numericConflictAbsolute: 0.01,
};

const corroboration = correlateEvidence(evidence, basePolicy).claims[0];
assert.equal(corroboration.status, "CORROBORATED");
assert.deepEqual(corroboration.independentSourceFamilies, ["venue-a", "venue-b"]);
assert.deepEqual(corroboration.dependentSourceIds, ["aggregator-c"]);
assert.equal(corroboration.evidenceIds.length, 3, "all evidence references must be preserved");
assert.equal(corroboration.duplicateClusters.length, 1, "exact duplicate values should be clustered");

const conflict = correlateEvidence([
  evidence[0],
  { ...evidence[1], id: "d", value: "103", numericValue: 103 },
], basePolicy).claims[0];
assert.equal(conflict.status, "DISPUTED");
assert.equal(conflict.conflicts.length, 1);

const stale = correlateEvidence([
  { ...evidence[0], observedAt: "2026-12-30T00:00:00.000Z" },
], basePolicy).claims[0];
assert.equal(stale.status, "STALE");

assert.throws(() => correlateEvidence([evidence[0], evidence[0]], basePolicy), /unique/);
console.log("Evidence correlation tests passed: duplicates, lineage, corroboration, conflicts, freshness, and ID validation.");
