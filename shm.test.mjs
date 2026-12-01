import test from "node:test";
import assert from "node:assert/strict";
import { calculateSHM, displacementAt } from "../physics-shm.mjs";

test("period matches 2*pi*sqrt(m/k)", () => {
  const r = calculateSHM({ amplitude: 0.1, stiffness: 50, mass: 2 });
  assert.ok(Math.abs(r.period - 2 * Math.PI * Math.sqrt(2 / 50)) < 1e-12);
});

test("frequency is reciprocal of period", () => {
  const r = calculateSHM({ amplitude: 0.2, stiffness: 10, mass: 0.5 });
  assert.ok(Math.abs(r.frequency * r.period - 1) < 1e-12);
});

test("total energy equals kinetic + potential at max speed", () => {
  const p = { amplitude: 0.3, stiffness: 40, mass: 1.5 };
  const r = calculateSHM(p);
  const kinetic = 0.5 * p.mass * r.maxSpeed ** 2;
  assert.ok(Math.abs(kinetic - r.totalEnergy) < 1e-12);
});

test("displacement at t=0 equals amplitude and at quarter period is zero", () => {
  const p = { amplitude: 0.25, stiffness: 20, mass: 1 };
  const r = calculateSHM(p);
  assert.ok(Math.abs(displacementAt(0, p) - 0.25) < 1e-12);
  assert.ok(Math.abs(displacementAt(r.period / 4, p)) < 1e-12);
});

test("rejects non-positive inputs", () => {
  assert.throws(() => calculateSHM({ amplitude: 0, stiffness: 1, mass: 1 }), RangeError);
  assert.throws(() => calculateSHM({ amplitude: 1, stiffness: -1, mass: 1 }), RangeError);
});
