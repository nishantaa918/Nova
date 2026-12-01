/* NOVA foundation interactions and first interactive science lab. */
import { calculateProjectile, projectilePosition } from "./physics.mjs";

const root = document.documentElement;
const themeButton = document.getElementById("themeToggle");
const themeText = document.getElementById("themeText");
const themeSymbol = document.getElementById("themeSymbol");
const menuToggle = document.getElementById("menuToggle");
const overlay = document.getElementById("mobileOverlay");
const sidebar = document.getElementById("sidebar");

const themes = ["dark", "light", "system"];
let themeMode = "dark";

try {
  const saved = localStorage.getItem("nova-theme");
  if (themes.includes(saved)) themeMode = saved;
} catch {
  // Storage can be unavailable in private browsing; the page still works.
}

function applyTheme() {
  const resolved = themeMode === "system"
    ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : themeMode;

  root.dataset.theme = resolved;
  if (themeText) themeText.textContent = themeMode[0].toUpperCase() + themeMode.slice(1);
  if (themeSymbol) themeSymbol.textContent = themeMode === "dark" ? "◐" : themeMode === "light" ? "☼" : "◑";
  try { localStorage.setItem("nova-theme", themeMode); } catch { /* Optional persistence. */ }
}

themeButton?.addEventListener("click", () => {
  themeMode = themes[(themes.indexOf(themeMode) + 1) % themes.length];
  applyTheme();
});

const systemPreference = window.matchMedia("(prefers-color-scheme: light)");
systemPreference.addEventListener?.("change", () => {
  if (themeMode === "system") applyTheme();
});

function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}

menuToggle?.addEventListener("click", () => {
  setMenu(!document.body.classList.contains("menu-open"));
});
overlay?.addEventListener("click", () => setMenu(false));
sidebar?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

applyTheme();

/* Projectile Motion Lab */
const speedInput = document.getElementById("speedRange");
const angleInput = document.getElementById("angleRange");
const gravityInput = document.getElementById("gravityRange");
const speedValue = document.getElementById("speedValue");
const angleValue = document.getElementById("angleValue");
const gravityValue = document.getElementById("gravityValue");
const rangeResult = document.getElementById("rangeResult");
const heightResult = document.getElementById("heightResult");
const timeResult = document.getElementById("timeResult");
const trajectoryPath = document.getElementById("trajectoryPath");
const trajectoryShadow = document.getElementById("trajectoryShadow");
const trajectoryProgress = document.getElementById("trajectoryProgress");
const xAxisScale = document.getElementById("xAxisScale");
const yAxisScale = document.getElementById("yAxisScale");
const marker = document.getElementById("trajectoryMarker");
const landing = document.getElementById("trajectoryLanding");
const launchButton = document.getElementById("launchButton");
const resetButton = document.getElementById("resetSimulation");
const simulationState = document.getElementById("simulationState");

const defaults = { speed: 20, angle: 45, gravity: 9.8 };
const plot = { left: 45, right: 475, baseline: 198, top: 28 };
let currentModel = null;
let animationFrame = null;
let animationStartedAt = 0;
let isPlaying = false;
let isComplete = false;
let animationProgress = 0;
let trajectoryLength = 0;
const replayDuration = 2200;

function format(value, digits = 2) {
  return Number(value).toFixed(digits);
}

function stopAnimation() {
  if (animationFrame !== null) cancelAnimationFrame(animationFrame);
  animationFrame = null;
  isPlaying = false;
}

function renderProjectile() {
  if (!speedInput || !angleInput || !gravityInput || !trajectoryPath) return;

  stopAnimation();
  isComplete = false;
  animationProgress = 0;
  const speed = Number(speedInput.value);
  const angleDeg = Number(angleInput.value);
  const gravity = Number(gravityInput.value);
  currentModel = calculateProjectile({ speed, angleDeg, gravity });

  speedValue.textContent = `${format(speed, 0)} m/s`;
  angleValue.textContent = `${format(angleDeg, 0)}°`;
  gravityValue.textContent = `${format(gravity, 1)} m/s²`;
  rangeResult.innerHTML = `${format(currentModel.range, 2)} <em>m</em>`;
  heightResult.innerHTML = `${format(currentModel.maxHeight, 2)} <em>m</em>`;
  timeResult.innerHTML = `${format(currentModel.flightTime, 2)} <em>s</em>`;

  // Keep one shared metres-to-pixels scale on both axes. The previous
  // implementation stretched X and Y independently, making every launch
  // look like the same parabola even when the physical values changed.
  const widthScale = (plot.right - plot.left) / Math.max(currentModel.range * 1.12, 1);
  const heightScale = (plot.baseline - plot.top) / Math.max(currentModel.maxHeight * 1.18, 1);
  const pixelsPerMetre = Math.min(6, widthScale, heightScale);
  const points = Array.from({ length: 101 }, (_, index) => {
    const time = currentModel.flightTime * index / 100;
    const position = projectilePosition(currentModel, time);
    const x = plot.left + position.x * pixelsPerMetre;
    const y = plot.baseline - position.y * pixelsPerMetre;
    return { x, y };
  });
  const pathData = points.map((point, index) =>
    `${index === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`
  ).join(" ");

  trajectoryPath.setAttribute("d", pathData);
  trajectoryShadow?.setAttribute("d", pathData);
  trajectoryProgress?.setAttribute("d", pathData);
  if (trajectoryProgress) {
    trajectoryLength = trajectoryProgress.getTotalLength();
    trajectoryProgress.style.strokeDasharray = String(trajectoryLength);
    trajectoryProgress.style.strokeDashoffset = String(trajectoryLength);
  }
  if (xAxisScale) xAxisScale.textContent = `DISTANCE 0–${format(currentModel.range)} m →`;
  if (yAxisScale) yAxisScale.textContent = `HEIGHT ${format(currentModel.maxHeight)} m ↑`;
  const end = points[points.length - 1];
  landing?.setAttribute("cx", end.x);
  landing?.setAttribute("cy", end.y);
  marker.setAttribute("cx", points[0].x);
  marker.setAttribute("cy", points[0].y);
  launchButton.textContent = "Run simulation";
  simulationState.textContent = "READY TO EXPLORE";
}

function finishAnimation() {
  stopAnimation();
  isComplete = true;
  animationProgress = 1;
  const length = trajectoryPath.getTotalLength();
  const end = trajectoryPath.getPointAtLength(length);
  marker.setAttribute("cx", end.x);
  marker.setAttribute("cy", end.y);
  if (trajectoryProgress) trajectoryProgress.style.strokeDashoffset = "0";
  launchButton.textContent = "Replay simulation";
  simulationState.textContent = "SIMULATION COMPLETE";
}

function animateProjectile(timestamp) {
  if (!isPlaying) return;
  const progress = Math.min((timestamp - animationStartedAt) / replayDuration, 1);
  animationProgress = progress;
  const point = trajectoryPath.getPointAtLength(trajectoryLength * progress);
  marker.setAttribute("cx", point.x);
  marker.setAttribute("cy", point.y);
  if (trajectoryProgress) trajectoryProgress.style.strokeDashoffset = String(trajectoryLength * (1 - progress));

  if (progress >= 1) {
    finishAnimation();
    return;
  }
  animationFrame = requestAnimationFrame(animateProjectile);
}

launchButton?.addEventListener("click", () => {
  if (isPlaying) {
    stopAnimation();
    launchButton.textContent = "Resume simulation";
    simulationState.textContent = "PAUSED";
    return;
  }
  if (isComplete) renderProjectile();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishAnimation();
    return;
  }
  isPlaying = true;
  animationStartedAt = performance.now() - animationProgress * replayDuration;
  launchButton.textContent = "Pause simulation";
  simulationState.textContent = "PROJECTILE IN MOTION";
  animationFrame = requestAnimationFrame(animateProjectile);
});

[speedInput, angleInput, gravityInput].forEach((input) => {
  input?.addEventListener("input", renderProjectile);
});

resetButton?.addEventListener("click", () => {
  speedInput.value = String(defaults.speed);
  angleInput.value = String(defaults.angle);
  gravityInput.value = String(defaults.gravity);
  renderProjectile();
});

renderProjectile();
