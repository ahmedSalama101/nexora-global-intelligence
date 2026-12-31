import test from "node:test";
import assert from "node:assert/strict";
import { correlateEvidence } from "../app/lib/intelligence/evidence-correlation.ts";

const now = "2026-12-31T04:00:00.000Z";
const policy = {
  now,
  freshnessMsByClaim: { "price": 60_000 },
  numericConflictRelativePct: 0.5,
  numericConflictAbsolute: 0.000001,
};
const evidence = (overrides = {}) => ({
  id: "a",
  claimKey: "price",
  value: "100 USD",
  numericValue: 100,
  unit: "USD",
  sourceId: "venue-a",
  sourceFamily: "exchange-a",
  upstreamSourceIds: [],
  sourceUrl: "https://example.com/a",
  observedAt: "2026-12-31T03:59:00.000Z",
  kind: "OBSERVATION",
  entityId: "asset-x",
  ...overrides,
});

test("corroborates only distinct independent source families", () => {
  const result = correlateEvidence([
    evidence(),
    evidence({ id: "b", sourceId: "venue-b", sourceFamily: "exchange-b" }),
    evidence({ id: "c", sourceId: "venue-c", sourceFamily: "exchange-a" }),
  ], policy);
  assert.equal(result.claims[0].status, "CORROBORATED");
  assert.deepEqual(result.claims[0].independentSourceFamilies, ["exchange-a", "exchange-b"]);
});

test("does not count an aggregator with declared upstream lineage as independent", () => {
  const result = correlateEvidence([
    evidence(),
    evidence({
      id: "agg",
      sourceId: "aggregator",
      sourceFamily: "aggregator-family",
      upstreamSourceIds: ["venue-a"],
    }),
  ], policy);
  assert.equal(result.claims[0].status, "SINGLE_FAMILY");
  assert.deepEqual(result.claims[0].dependentSourceIds, ["aggregator"]);
});

test("does not count interpretations or hypotheses as corroboration", () => {
  const result = correlateEvidence([
    evidence(),
    evidence({
      id: "interpretation",
      sourceId: "model",
      sourceFamily: "model-family",
      kind: "INTERPRETATION",
      numericValue: 150,
      value: "150 USD",
    }),
  ], policy);
  assert.equal(result.claims[0].status, "SINGLE_FAMILY");
  assert.equal(result.claims[0].conflicts.length, 0);
});

test("preserves duplicate observations and reports their cluster", () => {
  const result = correlateEvidence([
    evidence(),
    evidence({ id: "copy", sourceId: "venue-copy", sourceFamily: "exchange-copy" }),
  ], policy);
  assert.deepEqual(result.claims[0].duplicateClusters[0].evidenceIds, ["a", "copy"]);
  assert.equal(result.summary.observations, 2);
});

test("flags material disagreement between fresh observations", () => {
  const result = correlateEvidence([
    evidence(),
    evidence({ id: "b", sourceId: "venue-b", sourceFamily: "exchange-b", numericValue: 103, value: "103 USD" }),
  ], policy);
  assert.equal(result.claims[0].status, "DISPUTED");
  assert.equal(result.summary.conflictingClaims, 1);
});

test("marks evidence stale without deleting its provenance", () => {
  const result = correlateEvidence([
    evidence({ observedAt: "2026-12-31T03:00:00.000Z" }),
  ], policy);
  assert.equal(result.claims[0].status, "STALE");
  assert.deepEqual(result.claims[0].staleEvidenceIds, ["a"]);
  assert.deepEqual(result.claims[0].evidenceIds, ["a"]);
});

test("rejects duplicate evidence IDs and invalid timestamps", () => {
  assert.throws(() => correlateEvidence([evidence(), evidence()], policy), /unique/);
  assert.throws(() => correlateEvidence([evidence({ observedAt: "not-a-date" })], policy), /timestamp/);
});
