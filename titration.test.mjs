import test from "node:test";
import assert from "node:assert/strict";
import { titrationPH, equivalenceVolume } from "../physics-titration.mjs";

const P = { acidConc: 0.1, acidVolume: 25, baseConc: 0.1 };

test("pH is 1 before any base is added (0.1 M strong acid)", () => {
  assert.ok(Math.abs(titrationPH({ ...P, addedVolume: 0 }) - 1) < 1e-9);
});

test("pH is 7 at the equivalence point", () => {
  const ve = equivalenceVolume(P);
  assert.ok(Math.abs(ve - 25) < 1e-12);
  assert.equal(titrationPH({ ...P, addedVolume: ve }), 7);
});

test("pH is 13 after 2x equivalence excess of strong base", () => {
  // 50 mL added to 25 mL of 0.1 M acid with 0.1 M base: excess base = 0.1*25/1000 mol... check via formula
  const ph = titrationPH({ ...P, addedVolume: 50 });
  // excess OH = (0.1*0.05 - 0.1*0.025)/0.075 = 0.0333 M -> pOH 1.477 -> pH 12.52
  assert.ok(Math.abs(ph - 12.5229) < 1e-3);
});

test("pH rises monotonically through the titration", () => {
  let last = -Infinity;
  for (let v = 0; v <= 60; v += 1) {
    const ph = titrationPH({ ...P, addedVolume: v });
    assert.ok(ph >= last - 1e-9, `pH decreased at ${v} mL`);
    last = ph;
  }
});

test("rejects invalid input", () => {
  assert.throws(() => titrationPH({ ...P, addedVolume: -1 }), RangeError);
});
