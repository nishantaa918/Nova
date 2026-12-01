import test from "node:test";
import assert from "node:assert/strict";
import { logisticPopulation, logisticSummary } from "../physics-logistic.mjs";

const P = { N0: 10, r: 0.5, K: 1000 };

test("population starts at N0", () => {
  assert.ok(Math.abs(logisticPopulation(0, P) - 10) < 1e-9);
});

test("population approaches but never exceeds K", () => {
  assert.ok(logisticPopulation(20, P) < 1000);
  assert.ok(Math.abs(logisticPopulation(100, P) - 1000) < 1e-6);
});

test("population is at K/2 at the inflection time", () => {
  const { inflectionTime } = logisticSummary(P);
  assert.ok(Math.abs(logisticPopulation(inflectionTime, P) - 500) < 1e-6);
});

test("zero growth rate keeps population constant", () => {
  assert.ok(Math.abs(logisticPopulation(50, { N0: 10, r: 0, K: 100 }) - 10) < 1e-9);
});

test("rejects invalid input", () => {
  assert.throws(() => logisticPopulation(1, { N0: 0, r: 1, K: 10 }), RangeError);
});
