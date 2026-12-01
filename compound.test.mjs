import test from "node:test";
import assert from "node:assert/strict";
import { compoundAmount, simpleAmount, doublingTime } from "../physics-compound.mjs";

test("annual compounding matches P(1+r)^t", () => {
  assert.ok(Math.abs(compoundAmount({ principal: 1000, rate: 0.05, years: 10, perYear: 1 }) - 1000 * 1.05 ** 10) < 1e-9);
});

test("compound beats simple interest for t > 1", () => {
  const c = compoundAmount({ principal: 1000, rate: 0.05, years: 10, perYear: 12 });
  const s = simpleAmount({ principal: 1000, rate: 0.05, years: 10 });
  assert.ok(c > s);
});

test("zero years returns the principal", () => {
  assert.equal(compoundAmount({ principal: 500, rate: 0.1, years: 0, perYear: 4 }), 500);
});

test("doubling time at 7.2%-ish rate is about 10 years", () => {
  const t = doublingTime(0.0718);
  assert.ok(t > 9.5 && t < 10.5);
});

test("rejects invalid input", () => {
  assert.throws(() => compoundAmount({ principal: 0, rate: 0.05, years: 1, perYear: 1 }), RangeError);
});
