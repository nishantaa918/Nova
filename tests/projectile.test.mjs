import test from "node:test";
import assert from "node:assert/strict";
import { calculateProjectile, projectilePosition } from "../physics.mjs";

const closeTo = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);

test("45 degree launch produces the expected range, height and flight time", () => {
  const result = calculateProjectile({ speed: 20, angleDeg: 45, gravity: 9.8 });
  closeTo(result.flightTime, 2.8861501272920305);
  closeTo(result.range, 40.81632653061224);
  closeTo(result.maxHeight, 10.204081632653061);
});

test("complementary launch angles have equal ranges at equal speed and gravity", () => {
  const low = calculateProjectile({ speed: 24, angleDeg: 30, gravity: 9.81 });
  const high = calculateProjectile({ speed: 24, angleDeg: 60, gravity: 9.81 });
  closeTo(low.range, high.range);
});

test("vertical launch has zero horizontal range", () => {
  const result = calculateProjectile({ speed: 12, angleDeg: 90, gravity: 9.81 });
  closeTo(result.range, 0);
  assert.ok(result.maxHeight > 0);
});

test("horizontal launch from ground has zero flight time and height", () => {
  const result = calculateProjectile({ speed: 12, angleDeg: 0, gravity: 9.81 });
  closeTo(result.flightTime, 0);
  closeTo(result.maxHeight, 0);
});

test("projectile position starts at the origin", () => {
  const model = calculateProjectile({ speed: 20, angleDeg: 45, gravity: 9.8 });
  assert.deepEqual(projectilePosition(model, 0), { x: 0, y: 0 });
});

test("projectile returns to ground at the calculated flight time", () => {
  const model = calculateProjectile({ speed: 20, angleDeg: 45, gravity: 9.8 });
  const landing = projectilePosition(model, model.flightTime);
  closeTo(landing.x, model.range);
  closeTo(landing.y, 0);
});

test("invalid physical inputs are rejected", () => {
  assert.throws(() => calculateProjectile({ speed: 0, angleDeg: 45, gravity: 9.8 }), RangeError);
  assert.throws(() => calculateProjectile({ speed: 10, angleDeg: 45, gravity: 0 }), RangeError);
  assert.throws(() => calculateProjectile({ speed: 10, angleDeg: 91, gravity: 9.8 }), RangeError);
  assert.throws(() => calculateProjectile({ speed: Number.NaN, angleDeg: 45, gravity: 9.8 }), TypeError);
});

test("negative time is rejected by the position model", () => {
  const model = calculateProjectile({ speed: 20, angleDeg: 45, gravity: 9.8 });
  assert.throws(() => projectilePosition(model, -0.1), RangeError);
});
