/**
 * Lesson: Projectile Motion.
 * Rendering only. All physics lives in ../../physics.mjs (SI units).
 */
import { calculateProjectile, projectilePosition } from "../../physics.mjs";

export const meta = {
  id: "projectile-motion",
  title: "Projectile Motion",
  subject: "Physics",
  summary: "Change speed, angle and gravity. Watch the trajectory and the numbers respond.",
  minutes: 12
};

const DEFAULTS = { speed: 20, angle: 45, gravity: 9.8 };
const PLOT = { left: 45, right: 475, baseline: 198, top: 28 };
const REPLAY_MS = 2200;

const template = /* html */ `
  <div class="experiment-preview lesson-lab">
    <div class="preview-top">
      <span>PHYSICS / MECHANICS</span>
      <span class="preview-status"><i></i> <span data-state>READY TO EXPLORE</span></span>
    </div>

    <div class="trajectory-scene">
      <div class="trajectory-grid"></div>
      <div class="trajectory-axis axis-x"></div>
      <div class="trajectory-axis axis-y"></div>
      <svg data-svg viewBox="0 0 520 245" preserveAspectRatio="xMidYMid meet"
           role="img" aria-label="Live projectile trajectory graph">
        <defs>
          <linearGradient id="pathGlow" x1="0" x2="1">
            <stop offset="0" stop-color="#3ba9e8"></stop>
            <stop offset="1" stop-color="#82e5ef"></stop>
          </linearGradient>
        </defs>
        <path data-shadow class="trajectory-shadow"></path>
        <path data-path class="trajectory-path"></path>
        <path data-progress class="trajectory-progress"></path>
        <circle class="trajectory-point" cx="45" cy="198" r="5"></circle>
        <circle data-landing class="trajectory-point end" cx="470" cy="198" r="5"></circle>
        <circle data-marker class="trajectory-marker" cx="45" cy="198" r="6"></circle>
      </svg>
      <div class="trajectory-label">PROJECTILE MOTION</div>
      <div class="axis-label x-label" data-xscale>DISTANCE 0 m &#8594;</div>
      <div class="axis-label y-label" data-yscale>HEIGHT 0 m &#8593;</div>
    </div>

    <div class="simulation-controls">
      <div class="control-row">
        <label for="lab-speed"><span>INITIAL SPEED</span><output data-speedout for="lab-speed">20 m/s</output></label>
        <input id="lab-speed" data-speed type="range" min="5" max="50" step="1" value="20">
      </div>
      <div class="control-row">
        <label for="lab-angle"><span>LAUNCH ANGLE</span><output data-angleout for="lab-angle">45&#176;</output></label>
        <input id="lab-angle" data-angle type="range" min="5" max="85" step="1" value="45">
      </div>
      <div class="control-row">
        <label for="lab-gravity"><span>GRAVITY</span><output data-gravityout for="lab-gravity">9.8 m/s&#178;</output></label>
        <input id="lab-gravity" data-gravity type="range" min="1" max="20" step="0.1" value="9.8">
      </div>
    </div>

    <div class="simulation-results" aria-live="polite">
      <div class="result-cell"><small>HORIZONTAL RANGE</small><strong data-range>0 <em>m</em></strong></div>
      <div class="result-cell"><small>MAXIMUM HEIGHT</small><strong data-height>0 <em>m</em></strong></div>
      <div class="result-cell"><small>FLIGHT TIME</small><strong data-time>0 <em>s</em></strong></div>
    </div>

    <div class="lesson-actions">
      <button class="button button-primary" type="button" data-launch>Run simulation</button>
      <button class="button button-secondary" type="button" data-reset>Reset</button>
    </div>
  </div>

  <section class="lesson-note">
    <h2>What the model assumes</h2>
    <ul>
      <li>Launch and landing happen at the same height.</li>
      <li>Air resistance is ignored, so the real range is slightly shorter.</li>
      <li>Gravity acts downwards only; 9.8 m/s&#178; is Earth at sea level.</li>
    </ul>
  </section>

  <section class="checkpoint" data-checkpoint>
    <h2>Checkpoint</h2>
    <p>At a fixed launch angle, what happens to the range when gravity increases?</p>
    <div class="checkpoint-options">
      <button type="button" data-answer="wrong">It increases.</button>
      <button type="button" data-answer="right">It decreases.</button>
      <button type="button" data-answer="wrong">It stays the same.</button>
    </div>
    <p class="checkpoint-feedback" data-feedback role="status"></p>
  </section>
`;

export function mount(root) {
  root.innerHTML = template;
  const q = (selector) => root.querySelector(selector);

  const speedEl = q("[data-speed]");
  const angleEl = q("[data-angle]");
  const gravityEl = q("[data-gravity]");
  const speedOut = q("[data-speedout]");
  const angleOut = q("[data-angleout]");
  const gravityOut = q("[data-gravityout]");
  const rangeOut = q("[data-range]");
  const heightOut = q("[data-height]");
  const timeOut = q("[data-time]");
  const path = q("[data-path]");
  const shadow = q("[data-shadow]");
  const progress = q("[data-progress]");
  const marker = q("[data-marker]");
  const landing = q("[data-landing]");
  const xScale = q("[data-xscale]");
  const yScale = q("[data-yscale]");
  const state = q("[data-state]");
  const launchBtn = q("[data-launch]");
  const resetBtn = q("[data-reset]");

  let model = null;
  let frame = null;
  let startedAt = 0;
  let playing = false;
  let complete = false;
  let progressRatio = 0;
  let pathLength = 0;

  const fmt = (value, digits = 2) => Number(value).toFixed(digits);

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    playing = false;
  }

  function render() {
    stop();
    complete = false;
    progressRatio = 0;

    const speed = Number(speedEl.value);
    const angleDeg = Number(angleEl.value);
    const gravity = Number(gravityEl.value);
    model = calculateProjectile({ speed, angleDeg, gravity });

    speedOut.textContent = `${fmt(speed, 0)} m/s`;
    angleOut.textContent = `${fmt(angleDeg, 0)}\u00B0`;
    gravityOut.textContent = `${fmt(gravity, 1)} m/s\u00B2`;
    rangeOut.innerHTML = `${fmt(model.range)} <em>m</em>`;
    heightOut.innerHTML = `${fmt(model.maxHeight)} <em>m</em>`;
    timeOut.innerHTML = `${fmt(model.flightTime)} <em>s</em>`;

    // One shared metres-to-pixels scale so the curve keeps its real shape.
    const widthScale = (PLOT.right - PLOT.left) / Math.max(model.range * 1.12, 1);
    const heightScale = (PLOT.baseline - PLOT.top) / Math.max(model.maxHeight * 1.18, 1);
    const ppm = Math.min(6, widthScale, heightScale);

    const points = Array.from({ length: 101 }, (_, index) => {
      const t = (model.flightTime * index) / 100;
      const p = projectilePosition(model, t);
      return { x: PLOT.left + p.x * ppm, y: PLOT.baseline - p.y * ppm };
    });

    const d = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(" ");

    path.setAttribute("d", d);
    shadow.setAttribute("d", d);
    progress.setAttribute("d", d);
    pathLength = progress.getTotalLength();
    progress.style.strokeDasharray = String(pathLength);
    progress.style.strokeDashoffset = String(pathLength);

    xScale.textContent = `DISTANCE 0\u2013${fmt(model.range)} m \u2192`;
    yScale.textContent = `HEIGHT ${fmt(model.maxHeight)} m \u2191`;

    const end = points[points.length - 1];
    landing.setAttribute("cx", end.x);
    landing.setAttribute("cy", end.y);
    marker.setAttribute("cx", points[0].x);
    marker.setAttribute("cy", points[0].y);

    launchBtn.textContent = "Run simulation";
    state.textContent = "READY TO EXPLORE";
  }

  function finish() {
    stop();
    complete = true;
    progressRatio = 1;
    const end = path.getPointAtLength(path.getTotalLength());
    marker.setAttribute("cx", end.x);
    marker.setAttribute("cy", end.y);
    progress.style.strokeDashoffset = "0";
    launchBtn.textContent = "Replay simulation";
    state.textContent = "SIMULATION COMPLETE";
  }

  function tick(timestamp) {
    if (!playing) return;
    progressRatio = Math.min((timestamp - startedAt) / REPLAY_MS, 1);
    const point = path.getPointAtLength(pathLength * progressRatio);
    marker.setAttribute("cx", point.x);
    marker.setAttribute("cy", point.y);
    progress.style.strokeDashoffset = String(pathLength * (1 - progressRatio));

    if (progressRatio >= 1) {
      finish();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function onLaunch() {
    if (playing) {
      stop();
      launchBtn.textContent = "Resume simulation";
      state.textContent = "PAUSED";
      return;
    }
    if (complete) render();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    playing = true;
    startedAt = performance.now() - progressRatio * REPLAY_MS;
    launchBtn.textContent = "Pause simulation";
    state.textContent = "PROJECTILE IN MOTION";
    frame = requestAnimationFrame(tick);
  }

  function onReset() {
    speedEl.value = String(DEFAULTS.speed);
    angleEl.value = String(DEFAULTS.angle);
    gravityEl.value = String(DEFAULTS.gravity);
    render();
  }

  function onAnswer(event) {
    const button = event.target.closest("[data-answer]");
    if (!button) return;
    const correct = button.dataset.answer === "right";
    const feedback = q("[data-feedback]");
    feedback.textContent = correct
      ? "Correct. With the same angle, range = v\u00B2 sin(2\u03B8) / g, so a larger g means a shorter flight and a shorter range."
      : "Not quite. Range depends on g in the denominator, so raising gravity shortens the flight.";
    feedback.dataset.correct = String(correct);
  }

  [speedEl, angleEl, gravityEl].forEach((el) => el.addEventListener("input", render));
  launchBtn.addEventListener("click", onLaunch);
  resetBtn.addEventListener("click", onReset);
  const checkpoint = q("[data-checkpoint]");
  checkpoint.addEventListener("click", onAnswer);

  render();

  return {
    destroy() {
      stop();
      checkpoint.removeEventListener("click", onAnswer);
      root.innerHTML = "";
    }
  };
}
