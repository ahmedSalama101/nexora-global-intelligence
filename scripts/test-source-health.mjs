import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../app/lib/intelligence/source-health.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { classifySourceProbe, summarizeSourceProbes } = await import(moduleUrl);

assert.equal(classifySourceProbe({ ok: true, latencyMs: 100, validPayload: true }).state, "HEALTHY");
assert.equal(classifySourceProbe({ ok: true, latencyMs: 100, configured: true, validPayload: true }).state, "HEALTHY");
assert.equal(classifySourceProbe({ ok: true, latencyMs: 2500, validPayload: true }).state, "DEGRADED");
assert.equal(classifySourceProbe({ ok: true, latencyMs: 100, validPayload: false }).state, "DEGRADED");
assert.equal(classifySourceProbe({ ok: false, status: 429, latencyMs: 100, validPayload: false }).state, "DEGRADED");
assert.equal(classifySourceProbe({ ok: false, status: 503, latencyMs: 100, validPayload: false }).state, "UNAVAILABLE");
assert.equal(classifySourceProbe({ ok: false, latencyMs: 100, configured: false, validPayload: false }).state, "NOT_CHECKED");
assert.equal(classifySourceProbe({ ok: false, latencyMs: -1, validPayload: false }).state, "UNAVAILABLE");
assert.deepEqual(
  summarizeSourceProbes(["HEALTHY", "DEGRADED", "UNAVAILABLE", "NOT_CHECKED", "HEALTHY"]),
  { HEALTHY: 2, DEGRADED: 1, UNAVAILABLE: 1, NOT_CHECKED: 1 }
);
console.log("Source health tests passed: healthy, slow, invalid payload, rate limit, outage, missing config, and summary.");
