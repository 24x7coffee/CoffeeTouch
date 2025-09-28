// renderer.js — profiles + themes + scaling + drag/snap + debug + toasts

const $ = (sel) => document.querySelector(sel);

let layer = null;
let positions = {};
let debug = false;

// From URL (provided by main.js)
const qp = new URLSearchParams(location.search);
let currentProfile = qp.get("profile") || "strip-1920x515";
let currentTheme   = qp.get("theme")   || "industrial-neon";

// Design space (default; overridden by positions._design or theme.manifest.design)
let design = { width: 1920, height: 515 };

/* ---------- design header ---------- */
function readDesignFromPositions(pos) {
  if (pos && pos._design && +pos._design.width && +pos._design.height) {
    design = { width: +pos._design.width, height: +pos._design.height };
  }
}

/* ---------- scale entire layer ---------- */
function applyScale() {
  const L = $("#buttons-layer");
  if (!L) return;
  const ww = window.innerWidth, hh = window.innerHeight;
  const sx = ww / design.width, sy = hh / design.height;
  const scale = Math.min(sx, sy);
  const offX = Math.round((ww - design.width * scale) / 2);
  const offY = Math.round((hh - design.height * scale) / 2);
  L.style.transform = `translate(${offX}px, ${offY}px) scale(${scale})`;
  L.style.transformOrigin = "0 0";
  L.style.willChange = "transform";
}

/* ---------- toasts ---------- */
function toast(msg, kind = "info", ms = 3500) {
  const n = document.createElement("div");
  n.className = `toast ${kind}`;
  n.textContent = msg;
  document.body.appendChild(n);
  setTimeout(() => n.remove(), ms);
}
window.touchAPI?.onError?.((msg) => toast(msg || "Error", "err", 5000));

/* ---------- debug panel ---------- */
function debugPanel() {
  let d = $("#dbg");
  if (!d) {
    d = document.createElement("div");
    d.id = "dbg";
    d.style.cssText = "position:fixed;left:8px;bottom:8px;font:12px monospace;color:#9f9;opacity:.85;background:#041;padding:6px 8px;border:1px solid #0a5;border-radius:6px;z-index:9999";
    document.body.appendChild(d);
  }
  const count = document.querySelectorAll(".btn").length;
  const ww = innerWidth, hh = innerHeight;
  d.textContent = `theme=${currentTheme} | profile=${currentProfile} | design=${design.width}x${design.height} | window=${ww}x${hh} | buttons=${count}`;
}
setInterval(debugPanel, 1000);

/* ---------- state classes ---------- */
const COLORS = ["green", "amber", "red"];
const MODES  = ["idle", "active", "armed", "switching", "error"];

function setMode(el, mode = "idle", color = "green") {
  el.classList.add("btn");
  el.classList.remove(...COLORS, ...MODES);
  if (COLORS.includes(color)) el.classList.add(color);
  if (MODES.includes(mode))   el.classList.add(mode);
}

function applyFrame(el, geo) {
  el.style.position = "absolute";
  el.style.left   = (geo.left  ?? 0)   + "px";
  el.style.top    = (geo.top   ?? 0)   + "px";
  el.style.width  = (geo.width ?? 120) + "px";
  el.style.height = (geo.height?? 48)  + "px";
  setMode(el, geo.mode, geo.color);
}

/* ---------- theme loader ---------- */
async function applyTheme() {
  const t = await window.touchAPI.loadTheme(currentTheme);
  if (!t?.ok) {
    console.warn("Theme load failed:", t?.error);
    return;
  }
  const { manifest, backgroundUrl, icons } = t;

  // palette → css variables
  if (manifest.palette) {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(manifest.palette)) {
      root.style.setProperty(k, v);
    }
  }

  // background
  const bg = $(".bg");
  if (bg && backgroundUrl) bg.setAttribute("src", backgroundUrl);

  // store icons
  window.__THEME_ICONS__ = icons || {};

  // if theme defines design and positions don't, adopt it
  if (manifest.design && manifest.design.width && manifest.design.height) {
    if (!positions._design) {
      design = { width: +manifest.design.width, height: +manifest.design.height };
    }
  }
}

/* ---------- build UI ---------- */
async function buildButtons() {
  layer = $("#buttons-layer");
  if (!layer) { console.warn("buttons-layer not found"); return; }

  // 0) theme first (palette/bg ready)
  await applyTheme();

  // 1) load positions
  positions = await window.touchAPI.loadPositions(currentProfile);
  readDesignFromPositions(positions);

  // 2) (fallback) if theme set bg via URL already, we’re good.
  //    If not using themes, ensure profile bg still works:
  const bg = $(".bg");
  if (bg && !bg.getAttribute("src")) {
    const candidate = `./profiles/${currentProfile}/background.svg`;
    bg.setAttribute("src", candidate);
  }

  // 3) build
  layer.innerHTML = "";
  const entries = Object.entries(positions).filter(([k]) => k !== "_design");

  entries.forEach(([id, geo]) => {
    const div = document.createElement("div");
    div.id = id;
    div.dataset.id = id;

    // icon (if theme provides)
    const iconUrl = (window.__THEME_ICONS__ || {})[id];
    if (iconUrl) {
      const img = document.createElement("img");
      img.className = "icon";
      img.src = iconUrl;
      img.alt = "";
      div.appendChild(img);
    }

    // label
    const label = document.createElement("span");
    label.textContent = geo.label || id.replace(/^btn-/, "").toUpperCase();
    div.appendChild(label);

    applyFrame(div, geo);
    layer.appendChild(div);

    // actions
    if (id === "btn-mute") {
      div.addEventListener("click", async () => {
        setMode(div, "switching", "green");
        await window.touchAPI.muteToggle();
        setTimeout(() => setMode(div, "active", "green"), 300);
      });
    }
    if (id === "btn-pc1") {
      div.addEventListener("click", async () => {
        setMode(div, "switching", "amber");
        await window.touchAPI.kvmToPC1();
        setTimeout(() => {
          setMode(div, "active", "amber");
          const other = $("#btn-laptop");
          if (other) setMode(other, "idle", "amber");
        }, 500);
      });
    }
    if (id === "btn-laptop") {
      div.addEventListener("click", async () => {
        setMode(div, "switching", "amber");
        await window.touchAPI.kvmToLaptop();
        setTimeout(() => {
          setMode(div, "active", "amber");
          const other = $("#btn-pc1");
          if (other) setMode(other, "idle", "amber");
        }, 500);
      });
    }

    makeDraggable(div);
  });

  // 4) scale once after build
  applyScale();
  console.log("Built buttons:", document.querySelectorAll(".btn").length);
}

window.addEventListener("resize", applyScale);

/* ---------- drag in debug mode (snap to 5px) ---------- */
let dragging = null;
let start = { x: 0, y: 0, left: 0, top: 0 };
const SNAP = 5;

function makeDraggable(el) {
  el.tabIndex = 0;
  el.addEventListener("mousedown", (e) => {
    if (!debug) return;
    dragging = el;
    start.x = e.clientX;
    start.y = e.clientY;
    const id = el.dataset.id;
    start.left = positions[id].left;
    start.top  = positions[id].top;
    e.preventDefault();
  });
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const id = dragging.dataset.id;
    positions[id].left = Math.max(0, Math.round((start.left + dx) / SNAP) * SNAP);
    positions[id].top  = Math.max(0, Math.round((start.top  + dy) / SNAP) * SNAP);
    applyFrame(dragging, positions[id]);
  });
  window.addEventListener("mouseup", () => { dragging = null; });
}

/* ---------- keys: D=debug, S=save, arrows=nudge ---------- */
document.addEventListener("keydown", async (e) => {
  const key = e.key.toLowerCase();

  if (key === "d") {
    debug = !debug;
    document.body.classList.toggle("debug", debug);
    toast(debug ? "Debug ON" : "Debug OFF", "info", 1200);
    return;
  }

  if (key === "s") {
    await window.touchAPI.savePositions(positions, currentProfile);
    toast(`Saved positions → ${currentProfile}`, "info", 1500);
    return;
  }

  const active = document.activeElement;
  if (active && active.classList.contains("btn")) {
    const id = active.dataset.id;
    const step = e.shiftKey ? 10 : 1;
    let changed = false;

    if (e.key === "ArrowLeft")  { positions[id].left -= step; changed = true; }
    if (e.key === "ArrowRight") { positions[id].left += step; changed = true; }
    if (e.key === "ArrowUp")    { positions[id].top  -= step; changed = true; }
    if (e.key === "ArrowDown")  { positions[id].top  += step; changed = true; }
    if (changed) { e.preventDefault(); applyFrame(active, positions[id]); }
  }
});

/* ---------- config mode indicator ---------- */
window.touchAPI?.onConfigMode?.((isOn) => {
  document.body.classList.toggle("config", !!isOn);
  toast(isOn ? "Config Mode ON (windowed)" : "Config Mode OFF (pinned)", "info", 1200);
});

/* ---------- kickoff ---------- */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", buildButtons);
} else {
  buildButtons();
}
