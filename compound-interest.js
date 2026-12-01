/**
 * Lesson: Compound Interest. Rendering only. Model: ../../physics-compound.mjs
 */
import { compoundAmount, simpleAmount, doublingTime } from "../../physics-compound.mjs";

export const meta = {
  id: "compound-interest",
  title: "Compound Interest",
  subject: "Mathematics",
  summary: "See how exponential growth pulls away from simple interest over time.",
  minutes: 10
};

const T_MAX = 30;
const Y_MAX = 5000;

const template = /* html */ `
  <div class="experiment-preview lesson-lab">
    <div class="preview-top">
      <span>MATHEMATICS / EXPONENTIALS</span>
      <span class="preview-status"><i></i> <span data-state>READY TO EXPLORE</span></span>
    </div>
    <div class="trajectory-scene">
      <svg viewBox="0 0 520 245" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Compound and simple balance against time graph">
        <line x1="45" y1="198" x2="475" y2="198" stroke="currentColor" opacity=".3"></line>
        <line x1="45" y1="28" x2="45" y2="198" stroke="currentColor" opacity=".3"></line>
        <path data-simple class="trajectory-shadow"></path>
        <path data-path class="trajectory-path" style="stroke:#3ba9e8;stroke-dasharray:none"></path>
      </svg>
      <div class="trajectory-label">COMPOUND (solid) vs SIMPLE (dashed)</div>
    </div>
    <div class="simulation-controls">
      <div class="control-row">
        <label for="cmp-rate"><span>ANNUAL RATE</span><output data-rateout for="cmp-rate">5.0 %</output></label>
        <input id="cmp-rate" data-rate type="range" min="0" max="20" step="0.1" value="5">
      </div>
      <div class="control-row">
        <label for="cmp-freq"><span>COMPOUNDING PER YEAR</span><output data-freqout for="cmp-freq">1</output></label>
        <input id="cmp-freq" data-freq type="range" min="1" max="365" step="1" value="1">
      </div>
    </div>
    <div class="simulation-results" aria-live="polite">
      <div class="result-cell"><small>BALANCE AFTER 30 YEARS</small><strong data-final>0</strong></div>
      <div class="result-cell"><small>DOUBLING TIME</small><strong data-double>0 <em>years</em></strong></div>
      <div class="result-cell"><small>VS SIMPLE INTEREST</small><strong data-gain>0</strong></div>
    </div>
  </div>
  <section class="lesson-note">
    <h2>What the model assumes</h2>
    <ul>
      <li>Principal of 1,000 with no deposits or withdrawals; interest is credited at each compounding period.</li>
      <li>A = P(1 + r/n)<sup>nt</sup>; simple interest is A = P(1 + rt).</li>
      <li>Ignores fees, tax and inflation.</li>
    </ul>
  </section>
`;

const PRINCIPAL = 1000;

export function mount(root) {
  root.innerHTML = template;
  const q = (s) => root.querySelector(s);
  const draw = () => {
    const rate = Number(q("[data-rate]").value) / 100;
    const perYear = Number(q("[data-freq]").value);
    q("[data-rateout]").textContent = (rate * 100).toFixed(1) + " %";
    q("[data-freqout]").textContent = perYear;
    const p = { principal: PRINCIPAL, rate, perYear };
    const finalC = compoundAmount({ ...p, years: T_MAX });
    const finalS = simpleAmount({ principal: PRINCIPAL, rate, years: T_MAX });
    q("[data-final]").innerHTML = "$" + Math.round(finalC).toLocaleString();
    q("[data-double]").innerHTML = (rate > 0 ? doublingTime(rate).toFixed(1) : "\u2014") + " <em>years</em>";
    q("[data-gain]").textContent = "+$" + Math.round(finalC - finalS).toLocaleString();
    const pathFor = (fn) => {
      let d = "";
      for (let t = 0; t <= T_MAX; t += 0.5) {
        const x = 45 + (430 * t) / T_MAX;
        const y = 198 - (fn(t) / Y_MAX) * 170;
        d += (t === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
      }
      return d.trim();
    };
    q("[data-path]").setAttribute("d", pathFor((t) => compoundAmount({ ...p, years: t })));
    q("[data-simple]").setAttribute("d", pathFor((t) => simpleAmount({ principal: PRINCIPAL, rate, years: t })));
  };
  root.addEventListener("input", draw);
  draw();
  return { destroy() {} };
}
