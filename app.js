const root = document.documentElement;
const themeButton = document.querySelector("#themeToggle");
const themeSymbol = document.querySelector("#themeSymbol");
const themeText = document.querySelector("#themeText");
const menuToggle = document.querySelector("#menuToggle");
const sidebar = document.querySelector("#sidebar");
const overlay = document.querySelector("#mobileOverlay");

const storedTheme = localStorage.getItem("nova-theme") || "system";
let selectedTheme = storedTheme;

function applyTheme(choice) {
  selectedTheme = choice;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const actual = choice === "system" ? (systemDark ? "dark" : "light") : choice;
  root.dataset.theme = actual;
  themeText.textContent = choice === "system" ? "System" : choice[0].toUpperCase() + choice.slice(1);
  themeSymbol.textContent = actual === "dark" ? "◐" : "☼";
  themeButton.setAttribute("aria-label", `Appearance: ${choice}. Activate to change.`);
  localStorage.setItem("nova-theme", choice);
}

const themeOrder = ["dark", "light", "system"];
themeButton.addEventListener("click", () => {
  const next = themeOrder[(themeOrder.indexOf(selectedTheme) + 1) % themeOrder.length];
  applyTheme(next);
});

window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => {
  if (selectedTheme === "system") applyTheme("system");
});

function closeMenu() {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
  menuToggle.setAttribute("aria-expanded", "false");
}
menuToggle.addEventListener("click", () => {
  const open = sidebar.classList.toggle("open");
  overlay.classList.toggle("show", open);
  menuToggle.setAttribute("aria-expanded", String(open));
});
overlay.addEventListener("click", closeMenu);
sidebar.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));

document.querySelectorAll('.side-nav a, .top-links a').forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".side-nav a").forEach(item => item.classList.remove("active"));
    const match = sidebar.querySelector(`a[href="${link.getAttribute("href")}"]`);
    if (match) match.classList.add("active");
  });
});

applyTheme(storedTheme);
