/**
 * Lesson: Simple Harmonic Motion.
 * Rendering only. All physics lives in ../../physics-shm.mjs (SI units).
 */
import { calculateSHM, displacementAt } from "../../physics-shm.mjs";

export const meta = {
  id: "simple-harmonic-motion",
  title: "Simple Harmonic Motion",
  subject: "Physics",
  summary: "Stretch a spring, release it, and watch the period depend on mass and stiffness.",
  minutes: 12
};

const DEFAULTS = { amplitude: 0.2, stiffness: 20, mass: 1 };

const template = /* html */ `
  <div class="experiment-preview lesson-lab">
    <div class="preview-top">
      <span>PHYSICS / OSCILLATIONS</span>
      <span class="preview-status"><i></i> <span data-state>READY TO EXPLORE</span></span>
    </div>

    <div class="trajectory-scene">
      <svg data-svg viewBox="0 0 520 245" preserveAspectRatio="xMidYMid meet"
           role="img" aria-label="Live displacement against time graph">
        <line x1="45" y1="122" x2="475" y2="122" stroke="currentColor" opacity=".3"></line>
        <path data-path class="trajectory-path" style="stroke:#3ba9e8;stroke-dasharray:none"></path>
        <circle data-marker class="trajectory-marker" cx="45" cy="122" r="6"></circle>
      </svg>
      <div class="trajectory-label">DISPLACEMENT vs TIME</div>
    </div>

    <div class="simulation-controls">
      <div class="control-row">
        <label for="shm-amp"><span>AMPLITUDE</span><output data-ampout for="shm-amp">0.20 m</output></label>
        <input id="shm-amp" data-amp type="range" min="0.05" max="0.5" step="0.01" value="0.2">
      </div>
      <div class="control-row">
        <label for="shm-k"><span>SPRING STIFFNESS</span><output data-kout for="shm-k">20 N/m</output></label>
        <input id="shm-k" data-k type="range" min="5" max="100" step="1" value="20">
      </div>
      <div class="control-row">
        <label for="shm-m"><span>MASS</span><output data-mout for="shm-m">1.0 kg</output></label>
        <input id="shm-m" data-m type="range" min="0.2" max="5" step="0.1" value="1">
      </div>
    </div>

    <div class="simulation-results" aria-live="polite">
      <div class="result-cell"><small>PERIOD</small><strong data-period>0 <em>s</em></strong></div>
      <div class="result-cell"><small>MAX SPEED</small><strong data-vmax>0 <em>m/s</em></strong></div>
      <div class="result-cell"><small>TOTAL ENERGY</small><strong data-energy>0 <em>J</em></strong></div>
    </div>

    <div class="lesson-actions">
      <button class="button button-primary" type="button" data-launch>Release</button>
      <button class="button button-secondary" type="button" data-reset>Reset</button>
    </div>
  </div>

  <section class="lesson-note">
    <h2>What the model assumes</h2>
    <ul>
      <li>An ideal spring obeying Hooke&#8217;s law, with no friction or air resistance.</li>
      <li>Period depends only on mass and stiffness: T = 2&#960;&#8730;(m/k). Amplitude does not change it.</li>
      <li>Energy is conserved, shifting between kinetic and elastic potential energy.</li>
      <li>SI units throughout: metres, kilograms, newtons per metre, seconds, joules.</li>
    </ul>
  </section>
`;

const fmt = (n, d = 2) => n.toFixed(d);

export function mount(root) {
  root.innerHTML = template;
  const q = (s) => root.querySelector(s);
  const path = q("[data-path]");
  const marker = q("[data-marker]");
  const state = q("[data-state]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const readParams = () => ({
    amplitude: Number(q("[data-amp]").value),
    stiffness: Number(q("[data-k]").value),
    mass: Number(q("[data-m]").value)
  });

  let rafId = null;
  let startTime = null;

  function drawCurve(p, result) {
    const span = 2 * result.period; // show two full cycles
    const x0 = 45, x1 = 475, midY = 122, scaleY = 95 / p.amplitude;
    const steps = 200;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const t = (span * i) / steps;
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = midY - displacementAt(t, p) * scaleY;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1) + " ";
    }
    path.setAttribute("d", d.trim());
  }

  function updateReadouts(p, result) {
    q("[data-ampout]").textContent = fmt(p.amplitude) + " m";
    q("[data-kout]").textContent = Math.round(p.stiffness) + " N/m";
    q("[data-mout]").textContent = fmt(p.mass, 1) + " kg";
    q("[data-period]").innerHTML = fmt(result.period) + " <em>s</em>";
    q("[data-vmax]").innerHTML = fmt(result.maxSpeed) + " <em>m/s</em>";
    q("[data-energy]").innerHTML = fmt(result.totalEnergy, 3) + " <em>J</em>";
  }

  function refresh() {
    const p = readParams();
    const result = calculateSHM(p);
    updateReadouts(p, result);
    drawCurve(p, result);
    return { p, result };
  }

  function animate(ts) {
    if (startTime === null) startTime = ts;
    const { p, result } = refresh();
    const t = ((ts - startTime) / 1000) % (2 * result.period);
    const x = 45 + (430 * t) / (2 * result.period);
    const y = 122 - displacementAt(t, p) * (95 / p.amplitude);
    marker.setAttribute("cx", x.toFixed(1));
    marker.setAttribute("cy", y.toFixed(1));
    rafId = requestAnimationFrame(animate);
  }

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    startTime = null;
  }

  q("[data-launch]").addEventListener("click", () => {
    stop();
    state.textContent = "OSCILLATING";
    if (reduceMotion) { refresh(); state.textContent = "READY TO EXPLORE"; return; }
    rafId = requestAnimationFrame(animate);
  });

  q("[data-reset]").addEventListener("click", () => {
    stop();
    for (const [sel, v] of [["[data-amp]", DEFAULTS.amplitude], ["[data-k]", DEFAULTS.stiffness], ["[data-m]", DEFAULTS.mass]]) {
      q(sel).value = v;
    }
    state.textContent = "READY TO EXPLORE";
    refresh();
  });

  root.addEventListener("input", () => {
    if (!rafId) refresh();
  });

  refresh();
  return { destroy() { stop(); } };
}
