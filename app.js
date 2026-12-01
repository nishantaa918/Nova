/* NOVA foundation interactions — no framework or external API required. */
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
