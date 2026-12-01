/**
 * Lesson: Population Growth (logistic). Rendering only. Model: ../../physics-logistic.mjs
 */
import { logisticPopulation, logisticSummary } from "../../physics-logistic.mjs";

export const meta = {
  id: "logistic-growth",
  title: "Population Growth",
  subject: "Biology",
  summary: "Watch a population grow fast, then level off as it reaches the carrying capacity.",
  minutes: 12
};

const DEFAULTS = { N0: 10, r: 0.5, K: 1000 };
const T_MAX = 30;

const template = /* html */ `
  <div class="experiment-preview lesson-lab">
    <div class="preview-top">
      <span>BIOLOGY / POPULATIONS</span>
      <span class="preview-status"><i></i> <span data-state>READY TO EXPLORE</span></span>
    </div>
    <div class="trajectory-scene">
      <svg viewBox="0 0 520 245" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Population against time graph">
        <line x1="45" y1="198" x2="475" y2="198" stroke="currentColor" opacity=".3"></line>
        <line x1="45" y1="28" x2="45" y2="198" stroke="currentColor" opacity=".3"></line>
        <line data-kline x1="45" y1="28" x2="475" y2="28" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"></line>
        <path data-path class="trajectory-path" style="stroke:#3ba9e8;stroke-dasharray:none"></path>
        <circle data-marker class="trajectory-marker" cx="45" cy="198" r="6"></circle>
      </svg>
      <div class="trajectory-label">POPULATION vs TIME</div>
    </div>
    <div class="simulation-controls">
      <div class="control-row">
        <label for="bio-n0"><span>STARTING POPULATION</span><output data-n0out for="bio-n0">10</output></label>
        <input id="bio-n0" data-n0 type="range" min="1" max="200" step="1" value="10">
      </div>
      <div class="control-row">
        <label for="bio-r"><span>GROWTH RATE</span><output data-rout for="bio-r">0.50 /time</output></label>
        <input id="bio-r" data-r type="range" min="0" max="1.5" step="0.01" value="0.5">
      </div>
      <div class="control-row">
        <label for="bio-k"><span>CARRYING CAPACITY</span><output data-kout for="bio-k">1000</output></label>
        <input id="bio-k" data-k type="range" min="100" max="2000" step="10" value="1000">
      </div>
    </div>
    <div class="simulation-results" aria-live="polite">
      <div class="result-cell"><small>POPULATION AT t=20</small><strong data-n20>0</strong></div>
      <div class="result-cell"><small>HALF-CAPACITY TIME</small><strong data-tinf>0 <em>time</em></strong></div>
      <div class="result-cell"><small>CAPACITY</small><strong data-cap>0</strong></div>
    </div>
  </div>
  <section class="lesson-note">
    <h2>What the model assumes</h2>
    <ul>
      <li>Logistic growth dN/dt = rN(1 &#8722; N/K): per-capita growth slows as N approaches K.</li>
      <li>Fastest growth occurs at K/2, the inflection point.</li>
      <li>Ignores predation, disease, migration and age structure; time units are arbitrary.</li>
    </ul>
  </section>
`;

export function mount(root) {
  root.innerHTML = template;
  const q = (s) => root.querySelector(s);
  const draw = () => {
    const p = { N0: Number(q("[data-n0]").value), r: Number(q("[data-r]").value), K: Number(q("[data-k]").value) };
    if (p.N0 > p.K) p.N0 = p.K;
    const { inflectionTime } = logisticSummary(p.r > 0 ? p : { ...p, r: 1e-9 });
    q("[data-n0out]").textContent = Math.round(p.N0);
    q("[data-rout]").textContent = p.r.toFixed(2) + " /time";
    q("[data-kout]").textContent = Math.round(p.K);
    q("[data-n20]").textContent = Math.round(logisticPopulation(20, p));
    q("[data-tinf]").innerHTML = (p.r > 0 && p.N0 < p.K ? inflectionTime.toFixed(1) : "—") + " <em>time</em>";
    q("[data-cap]").textContent = Math.round(p.K);
    q("[data-kline]").setAttribute("y1", (198 - (p.K / 2200) * 170).toFixed(1));
    q("[data-kline]").setAttribute("y2", (198 - (p.K / 2200) * 170).toFixed(1));
    let d = "";
    for (let t = 0; t <= T_MAX; t += 0.25) {
      const x = 45 + (430 * t) / T_MAX;
      const y = 198 - (logisticPopulation(t, p) / 2200) * 170;
      d += (t === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
    }
    q("[data-path]").setAttribute("d", d.trim());
  };
  root.addEventListener("input", draw);
  draw();
  return { destroy() {} };
}
