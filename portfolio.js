"use strict";
const vi = document.documentElement.lang === "vi";
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];

const themeButton = one(".theme-toggle");
const root = document.documentElement;
function applyTheme(dark) {
  const label = vi
    ? dark
      ? "Chuyển sang giao diện sáng"
      : "Chuyển sang giao diện tối"
    : dark
      ? "Switch to light mode"
      : "Switch to dark mode";
  root.dataset.theme = dark ? "dark" : "light";
  one('meta[name="theme-color"]').content = dark ? "#070910" : "#ffffff";
  themeButton.title = label;
  themeButton.setAttribute("aria-label", label);
}
applyTheme(root.dataset.theme === "dark");
themeButton.hidden = false;
themeButton.addEventListener("click", () => {
  applyTheme(root.dataset.theme !== "dark");
  try {
    localStorage.setItem("vdh-theme", root.dataset.theme);
  } catch {
    // A blocked storage API should not prevent changing the current page.
  }
});
addEventListener("storage", (event) => {
  if (event.key === "vdh-theme" || event.key === null) applyTheme(event.newValue === "dark");
});

// Resolve the language pair against the actual host and repository subpath.
if (location.protocol.startsWith("http")) {
  for (const alternate of all("link[hreflang]")) {
    alternate.href = new URL(alternate.getAttribute("href"), document.baseURI).href;
  }
}

// Keep navigation and project links usable without scripting.
const header = one("header");
const menu = one(".menu");
const links = all("nav a");
const sections = links.map((link) => one(link.hash));
const language = one(".language");
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}
menu.hidden = false;
menu.addEventListener("click", () =>
  menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true"),
);
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener("focusin", (event) => {
  if (!header.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
matchMedia("(max-width:850px)").addEventListener("change", closeMenu);
let current = 0;
function highlight() {
  const index = sections.reduce(
    (last, section, i) => (section.getBoundingClientRect().top <= innerHeight * 0.32 ? i : last),
    0,
  );
  const active =
    innerHeight + scrollY >= document.documentElement.scrollHeight - 2 ? links.length - 1 : index;
  if (current === active) return;
  links[current].removeAttribute("aria-current");
  links[active].setAttribute("aria-current", "location");
  current = active;
}
addEventListener("scroll", highlight, { passive: true });
addEventListener("resize", highlight);
// The first link is already active at the top. Avoid forcing a layout on startup.
if (location.hash) addEventListener("load", highlight, { once: true });

const projects = all(".project");
const filters = one(".filters");
function filterProjects(filter) {
  for (const project of projects)
    project.hidden = filter !== "all" && project.dataset.type !== filter;
  for (const button of all("button", filters))
    button.setAttribute("aria-pressed", button.dataset.filter === filter);
}
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) filterProjects(button.dataset.filter);
});
filters.hidden = false;
function syncAnchor() {
  const destination = new URL(language.href);
  destination.hash = location.hash;
  language.href = destination.href;
  const target = projects.find((project) => "#" + project.id === location.hash);
  if (target?.hidden) {
    filterProjects("all");
    target.scrollIntoView();
  }
}
syncAnchor();
addEventListener("hashchange", syncAnchor);

// The same case study is an inline disclosure in browsers without dialog support.
const dialog = one("dialog");
if (typeof dialog.showModal === "function") {
  const panel = one(".window", dialog);
  let origin;
  for (const project of projects) {
    const trigger = one("summary", project);
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      origin = trigger.parentElement;
      const study = one(".study", origin);
      const video = one("video", study);
      if (video && !video.poster) video.poster = video.dataset.poster;
      one(".study-title", study).id = "study-title";
      panel.append(study);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (!origin || dialog.open) return;
    const study = one(".study", panel);
    one("video", study)?.pause();
    one(".study-title", study).removeAttribute("id");
    origin.append(study);
    origin = null;
  });
}

// Complete-evidence recall gain in percentage points, skip policy.
const chart = one(".chart");
const scores = { 400: [3.87, 1.36, 2.16, 2.65], 800: [2.61, 0.21, 1.64, 2.35] };
function updateChart() {
  const budget = one("input:checked", chart).value;
  one(".budget", chart).textContent = budget + (vi ? " token" : " tokens");
  all(".bar-row", chart).forEach((row, i) => {
    const value = scores[budget][i];
    one("i", row).style.width = value * 25 + "%";
    one("strong", row).textContent = "+" + value.toFixed(2).replace(".", vi ? "," : ".");
  });
}
one("fieldset", chart).hidden = false;
chart.addEventListener("change", updateChart);
addEventListener("pageshow", () => {
  if (one("#budget800", chart).checked) updateChart();
});

const copy = one(".email button");
if (navigator.clipboard?.writeText) {
  const address = one(".email a");
  const status = one(".email [role=status]");
  let timeout;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = vi ? "Đã sao chép email" : "Email copied";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      status.textContent = vi ? "Chọn Sao chép để lưu email" : "Select Copy to save the address";
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => (status.textContent = ""), 3000);
  });
}

// Only animate small glints. No canvas loop, and no updates on touch devices.
const hero = one(".hero");
const stars = one(".sparkles");
const motion = matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)");
function light(event) {
  const rect = stars.getBoundingClientRect();
  stars.style.setProperty("--x", event.clientX - rect.left + "px");
  stars.style.setProperty("--y", event.clientY - rect.top + "px");
}
function resetLight() {
  stars.style.removeProperty("--x");
  stars.style.removeProperty("--y");
}
function setupLight() {
  stars.replaceChildren();
  hero.removeEventListener("pointermove", light);
  hero.removeEventListener("pointerleave", resetLight);
  resetLight();
  if (!motion.matches) return;
  for (let i = 0; i < 26; i++) {
    const dot = document.createElement("i");
    const size = (i % 3) + 1;
    const x = ((i * 37) % 87) + 8;
    const y = ((i * 53) % 81) + 9;
    dot.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:-${i * 0.41}s`;
    stars.append(dot);
  }
  hero.addEventListener("pointermove", light, { passive: true });
  hero.addEventListener("pointerleave", resetLight);
}
motion.addEventListener("change", setupLight);
setupLight();
