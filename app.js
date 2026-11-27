const $ = (s) => document.querySelector(s);
const q = $("#q"), suggest = $("#suggest"), clear = $("#clear");

// --- Look ---
// What you pick in the settings menu (press ,) is saved in this browser and wins over config.js.
const DEFAULTS = { ...CONFIG };
// A saved value that won't read back (hand-edited, half-written) falls back to the default instead of breaking the page.
const stored = (k, d) => {
  try { const v = JSON.parse(localStorage[k]); return v && typeof v === "object" && Array.isArray(v) === Array.isArray(d) ? v : d; }
  catch { return d; }
};
// Words and Search tabs: title, message, hints, search engine. Only known keys, only text, and the search address must be a web one.
const WORDS = ["title", "message", "searchPlaceholder", "bookmarkPlaceholder", "searchUrl"];
Object.entries(stored("words", {})).forEach(([k, v]) => {
  if (WORDS.includes(k) && typeof v === "string" && (k !== "searchUrl" || /^https?:\/\//i.test(v))) CONFIG[k] = v;
});
document.title = CONFIG.title;
$("#message").textContent = CONFIG.message;
// Fonts: a file in /fonts, or a Google Font. The browser only downloads a font once it's shown.
// Each Google Font gets its own link, so a name Google doesn't know only fails by itself,
// and then the font installed on this PC with that name is used instead.
function loadFont(f) {
  const [src, weight = 400] = f.split(":");
  if (/\.(woff2?|ttf|otf)$/i.test(src)) {
    const name = src.replace(/\.\w+$/, ""), face = new FontFace(name, `url("fonts/${encodeURI(src)}")`);
    document.fonts.add(face);
    face.load().catch(() => console.warn(`Font file not found: fonts/${src}`));
    return { name, weight, face };
  }
  const link = Object.assign(document.createElement("link"), { rel: "stylesheet" });
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(src)}:wght@${weight}&display=swap`;
  document.head.append(link);
  return { name: src, weight, link };
}
const FONTS = [...CONFIG.fonts, ...stored("fonts", []).filter((f) => typeof f === "string")].map((f) => f.replace(/["'\\;{}<>]/g, "")).filter(Boolean).map(loadFont);
function setFont(name) {
  const f = FONTS.find((f) => f.name === name) || FONTS[0];
  if (!f) return;
  localStorage.font = f.name;
  document.documentElement.style.setProperty("--font", `"${f.name}"`);
  document.documentElement.style.setProperty("--weight", f.weight);
  $("#fontname").textContent = f.name;
}
setFont(localStorage.font);

// --- Layout: config value, or the one you last picked with "l" ---
const LAYOUTS = ["wake", "corner", "rail", "horizon"];
const body = document.body;
function setLayout(l) {
  body.dataset.layout = l;
  body.classList.toggle("wakes", l === "wake" || l === "corner");
  body.classList.toggle("icons", l === "corner" || l === "horizon");
  wake();
}

// --- Living wallpaper: changes each tab, hour or day. Glow and twinkle files share its name. ---
// Pictures added in the menu live in this browser (IndexedDB). They have no glow or twinkle layers.
const idb = (mode, fn, store = "walls") => new Promise((ok, no) => {
  const r = indexedDB.open("tobira", 2);
  r.onupgradeneeded = () => ["walls", "tints"].forEach((s) => r.result.objectStoreNames.contains(s) || r.result.createObjectStore(s, { autoIncrement: s === "walls" }));
  r.onerror = () => no(r.error);
  r.onblocked = () => no(new Error("An older Tobira tab still has the database open")); // reload old tabs once
  r.onsuccess = () => {
    const db = r.result;
    try {
      const t = db.transaction(store, mode), req = fn(t.objectStore(store));
      t.oncomplete = () => { db.close(); ok(req.result); };
      t.onerror = t.onabort = () => { db.close(); no(t.error || new Error("Saving was stopped")); };
    } catch (e) { db.close(); no(e); } // a full disk or a bad value throws here instead of in a callback
  };
});
const WALLS = [
  ...CONFIG.wallpapers.map((f) => ({ src: `wallpapers/${f}`, base: `wallpapers/${f.replace(/\.\w+$/, "")}` })),
  ...stored("addedWalls", []).map((id) => ({ id })),
];
const every = localStorage.change || CONFIG.wallpaperChange, hours = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 36e5);
const n = (every === "hour" ? hours : every === "day" ? Math.floor(hours / 24) : +localStorage.wallIndex || 0) % WALLS.length;
localStorage.wallIndex = n + 1;

// Tint: one colour grade for every wallpaper. Five colour stops from dark to light,
// baked into the pictures with a canvas once, so the moving layers stay cheap.
const TINTS = {
  None: ["", null],
  Amber: ["琥珀", [[16, 16, 18], [42, 40, 38], [138, 127, 114], [232, 130, 95], [239, 236, 228]]],
  Moon: ["月", [[12, 14, 20], [34, 40, 52], [112, 124, 140], [150, 180, 215], [236, 240, 246]]],
  Sakura: ["桜", [[18, 14, 18], [46, 36, 44], [140, 118, 124], [232, 150, 170], [246, 236, 238]]],
  Matcha: ["抹茶", [[14, 16, 14], [36, 42, 36], [118, 128, 108], [176, 196, 120], [238, 240, 224]]],
  Dusk: ["夕焼け", [[16, 12, 26], [44, 32, 60], [130, 100, 130], [240, 120, 80], [250, 226, 200]]],
  Ink: ["墨", [[14, 14, 14], [40, 40, 40], [128, 128, 128], [180, 180, 180], [240, 240, 240]]],
};
const AT = [0, .4, .7, .88, 1]; // where each stop sits, from black (0) to white (1)
let tint = [localStorage.tint, CONFIG.tint].find((t) => TINTS[t]) || "None";
function lutOf(stops) {
  const t = new Uint8ClampedArray(768);
  for (let v = 0; v < 256; v++) {
    let i = 0;
    while (i < 3 && v / 255 > AT[i + 1]) i++;
    const k = (v / 255 - AT[i]) / (AT[i + 1] - AT[i]);
    for (let c = 0; c < 3; c++) t[v * 3 + c] = stops[i][c] + (stops[i + 1][c] - stops[i][c]) * k;
  }
  return t;
}
const baked = new Map();
// A tinted copy of a picture. Give a width for a small thumbnail.
function bake(url, name, width) {
  const stops = TINTS[name][1], key = `${url}|${name}|${width || 0}`;
  if (!stops && !width) return Promise.resolve(url);
  if (!baked.has(key)) baked.set(key, (async () => {
    // Tinting a full picture takes about a second, so the result is kept between page loads.
    // Added pictures get a new blob: address each load, so they're not kept. the store never trims, fine for a few tints.
    const keep = !url.startsWith("blob:"), at = `${key}|${stops}`;
    const hit = keep && (await idb("readonly", (s) => s.get(at), "tints").catch(() => null));
    if (hit) return URL.createObjectURL(hit);
    const img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const w = width || img.naturalWidth, h = Math.round(img.naturalHeight * w / img.naturalWidth);
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    if (stops) {
      const d = g.getImageData(0, 0, w, h), p = d.data, t = lutOf(stops);
      for (let i = 0; i < p.length; i += 4) {
        const l = ((p[i] * 54 + p[i + 1] * 183 + p[i + 2] * 19) >> 8) * 3; // brightness, 0-255
        p[i] = t[l]; p[i + 1] = t[l + 1]; p[i + 2] = t[l + 2];
      }
      g.putImageData(d, 0, 0);
    }
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", .9));
    if (keep) idb("readwrite", (s) => s.put(blob, at), "tints").catch(() => {});
    return URL.createObjectURL(blob);
  })().catch(() => url)); // a picture the canvas can't read just shows untinted
  return baked.get(key);
}

const LAYERS = [$("#wall"), $("#glow"), ...document.querySelectorAll(".tw")];
let wallNow = n, showing = 0;
// The picture's address. Added ones are read from IndexedDB the first time.
async function srcOf(w) {
  if (!w.src) {
    const blob = await idb("readonly", (s) => s.get(w.id)).catch(() => null);
    if (blob) w.src = URL.createObjectURL(blob);
  }
  return w.src;
}
async function showWall(i = wallNow) {
  const w = WALLS[i], id = ++showing;
  if (!w) return;
  wallNow = i;
  if (!(await srcOf(w))) return i ? showWall(0) : undefined;
  const urls = [w.src, ...(w.base ? ["-glow", "-tw0", "-tw1", "-tw2"].map((x) => `${w.base}${x}.jpg`) : [])];
  const out = await Promise.all(urls.map((u, k) => bake(u, tint, 0, k > 0)));
  if (id !== showing) return;
  fadeFrom(LAYERS[0].style.backgroundImage);
  LAYERS.forEach((l, k) => (l.style.backgroundImage = out[k] ? `url("${out[k]}")` : "none"));
  const scene = $("#scene");
  if (!scene.classList.contains("lit")) {
    const img = new Image();
    img.src = out[0];
    await img.decode().catch(() => {}); // wait until it can paint, so the fade starts on the picture, not on black
    scene.classList.add("lit");
  }
}
// A new tint or picture fades in: a copy of the old picture sits on top and fades away.
function fadeFrom(old) {
  if (!old || old === "none" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ghost = Object.assign(document.createElement("div"), { className: "ghost" });
  ghost.style.backgroundImage = old;
  LAYERS[0].after(ghost);
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, easing: "ease-in-out", fill: "forwards" });
  setTimeout(() => ghost.remove(), 1300); // a timer, since film mode pauses animations and they never "finish"
}
function setTint(name) {
  tint = localStorage.tint = name;
  return showWall();
}
async function addWall(file) {
  const id = await idb("readwrite", (s) => s.add(file));
  localStorage.addedWalls = JSON.stringify([...stored("addedWalls", []), id]);
  WALLS.push({ id, src: URL.createObjectURL(file) });
  return showWall(WALLS.length - 1);
}
showWall();

// Motion: which living layers are on.
const MOTIONS = ["drift", "glow", "twinkle", "haze", "dust", "parallax", "film", "grain", "meteors", "fly", "rays", "shadow"];
let motion = localStorage.motion != null ? localStorage.motion.split(" ").filter(Boolean) : CONFIG.motion;
function setMotion(list) {
  motion = list;
  [...new Set([...MOTIONS, ...list])].forEach((m) => body.classList.toggle(m, list.includes(m)));
  // Film pauses every animation and steps it by hand, so turning it off has to let them run again.
  if (!list.includes("film")) document.getAnimations().forEach((a) => { if (a._s != null) { a._s = null; a.play(); } });
  if (!list.includes("parallax")) ["#par", "#haze", "#dust", "#fly"].forEach((id) => ($(id).style.transform = ""));
}
setMotion(motion);

for (let i = 0, r = Math.random; i < 60; i++) {
  const s = document.createElement("i"), big = r() < .15;
  s.style.cssText = `left:${r() * 100}%;top:${35 + r() * 75}%;--s:${big ? 2.5 + r() * 1.5 : 1 + r() * 1.6}px;--o:${big ? .9 : .35 + r() * .4};--d:${9 + r() * 14}s;--x:${(r() - .5) * 16}vw;animation-delay:${-r() * 23}s`;
  $("#dust").append(s);
}

// Meteors: start spots and long, uneven cycles so they never feel regular.
document.querySelectorAll("#sky i").forEach((m, k, _, r = Math.random) =>
  (m.style.cssText = `left:${55 + r() * 45}%;top:${3 + r() * 30}%;--d:${13 + k * 5 + r() * 6}s;--w:${-r() * 20}s`));
// Fireflies: low in the frame, each with its own wander and pulse.
for (let i = 0, r = Math.random; i < 16; i++) {
  const f = document.createElement("i");
  f.style.cssText = `left:${r() * 95}%;top:${45 + r() * 50}%;--dx:${(r() - .5) * 18}vw;--dy:${(r() - .5) * 14}vh;--tx:${7 + r() * 8}s;--ty:${5 + r() * 7}s;animation-delay:${-r() * 15}s`;
  f.innerHTML = `<b style="--p:${2.5 + r() * 4}s;animation-delay:${-r() * 10}s,${-r() * 6}s"></b>`;
  $("#fly").append(f);
}
// Rays: four styles (pick one in the menu). Each layer gets random gaps, widths and strengths,
// so it reads as light, not stripes. The CSS for each style sets how it moves.
const warm = (a) => `rgba(255,215,168,${a.toFixed(3)})`;
const beams = (head, from, to, gap, width, r = Math.random) => {
  let a = from, g = `${head},transparent 0`;
  while ((a += gap * (.2 + r())) < to) {
    const w = width * (.15 + r());
    g += `,transparent ${a}%,${warm(.04 + r() * .17)} ${a + w / 2}%,transparent ${a + w}%`;
    a += w;
  }
  return g + ",transparent 100%)";
};
const RAYS = {
  fan: ["扇", () => beams("conic-gradient(from 0deg at 30% 0", 29, 68, 3, 1.6)], // beams from one point, swaying
  shafts: ["斜光", () => beams("linear-gradient(100deg", 0, 100, 6, 3.5)], // slanted shafts drifting sideways
  dapple: ["木漏れ日", (r = Math.random) => Array.from({ length: 18 }, () => // light through leaves
    `radial-gradient(${(2 + r() * 6).toFixed(1)}vmax ${(1.5 + r() * 4).toFixed(1)}vmax at ${(r() * 100).toFixed(1)}% ${(r() * 75).toFixed(1)}%,${warm(.06 + r() * .16)},transparent)`).join(",")],
  sweep: ["灯台", (r = Math.random) => { // one soft beam swinging like a lighthouse
    const c = 40 + r() * 6, w = 2 + r() * 3;
    return `conic-gradient(from 0deg at 30% 0,transparent ${c - w * 2}%,${warm(.07)} ${c - w}%,${warm(.24)} ${c}%,${warm(.07)} ${c + w}%,transparent ${c + w * 2}%)`;
  }],
};
function setRays(name) {
  if (!RAYS[name]) name = "shafts";
  localStorage.rays = name;
  body.dataset.rays = name;
  document.querySelectorAll("#rays i").forEach((i) => i.style.setProperty("--fan", RAYS[name][1]()));
}
setRays(localStorage.rays || CONFIG.rays);
// Grain: random noise drawn once on a small canvas, then tiled.
const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 }), g = c.getContext("2d"), px = g.createImageData(256, 256);
for (let i = 0; i < px.data.length; i += 4) px.data[i] = px.data[i + 1] = px.data[i + 2] = Math.random() * 255, px.data[i + 3] = 255;
g.putImageData(px, 0, 0);
body.style.setProperty("--grain", `url(${c.toDataURL()})`);

// Depth: the nearer the layer, the further it moves with the mouse.
let raf = 0;
addEventListener("pointermove", (e) => {
  if (raf || !body.classList.contains("parallax")) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    [["#par", 28], ["#haze", 55], ["#dust", 90], ["#fly", 75]].forEach(([id, k]) =>
      ($(id).style.transform = `translate3d(${-x * k}px,${-y * k * .6}px,0)`));
  });
});

// Film: hold every animation to 30 frames a second, like a camera would.
// Animations are paused and stepped by one clock, so easing and timing stay the same.
setInterval(() => {
  if (!body.classList.contains("film")) return;
  const now = performance.now();
  document.getAnimations().forEach((a) => {
    if (a instanceof CSSTransition) return; // UI moves (settings zoom, fades) stay smooth; stepping a zoom makes Chrome redraw in boxes
    if (a._s == null) { a._s = now - (a.currentTime || 0); a.pause(); }
    a.currentTime = now - a._s;
  });
}, 1000 / 30);

// --- Clock ---
const tick = () => {
  const d = new Date();
  $("#clock b").textContent = d.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
  $("#clock small").textContent = d.toLocaleDateString("ja-JP", { month: "long", day: "numeric", weekday: "long" });
};
tick(); setInterval(tick, 10000);

// --- Wake: words show on mouse or key, hide after 12s idle unless you're typing ---
let idle;
function wake() {
  body.classList.add("awake");
  clearTimeout(idle);
  idle = setTimeout(() => { if (document.activeElement !== q && !q.value && !body.classList.contains("menu")) body.classList.remove("awake"); }, 12000);
}
addEventListener("pointermove", wake);
addEventListener("keydown", wake);

setLayout(LAYOUTS.includes(localStorage.layout) ? localStorage.layout : CONFIG.layout);

// Opening: how the first picture comes up. The CSS for each one is in style.css (data-load).
const LOADS = { gentle: "Gentle", haze: "Soft focus" };
function setLoad(name, replay) {
  if (!LOADS[name]) name = "gentle";
  body.dataset.load = name;
  if (!replay) return;
  localStorage.load = name;
  const scene = $("#scene");
  scene.classList.remove("lit");
  scene.offsetWidth; // apply the black start before it plays again
  scene.classList.add("lit");
}
setLoad(localStorage.load || CONFIG.load);

// --- Bookmarks ---
// Icons picked in the menu are saved per bookmark URL; then the config's icon; then the site's own favicon.
const ICONS = stored("icons", {});
const autoIcon = (url) => `https://www.google.com/s2/favicons?sz=64&domain=${new URL(url).hostname}`;
const pic = (b) => ICONS[b.url] || b.icon || autoIcon(b.url);
// The list edited in the menu is saved in this browser and replaces the one in config.js.
const webUrl = (u) => { try { return /^https?:$/.test(new URL(u).protocol); } catch { return false; } };
CONFIG.bookmarks = stored("bookmarks", CONFIG.bookmarks).filter((b) => b && typeof b.name === "string" && webUrl(b.url)).map((b) => ({ ...b })); // copies, so edits never touch DEFAULTS
let tiles;
function drawTiles() {
  tiles = CONFIG.bookmarks.map((b, i) => {
    const a = document.createElement("a");
    a.href = b.url;
    a.style.setProperty("--i", i);
    a.innerHTML = `<img alt=""><span></span>`;
    a.querySelector("img").src = pic(b);
    a.querySelector("span").textContent = b.name;
    return a;
  });
  $("#bookmarks").replaceChildren(...tiles);
}
drawTiles();

// --- Search ---
let mode = "web"; // or "bookmarks"
let items = [], active = -1, lastFetch = 0;

function setMode(m) {
  mode = m;
  q.placeholder = m === "web" ? CONFIG.searchPlaceholder : CONFIG.bookmarkPlaceholder;
  q.value = "";
  update();
}

const isUrl = (s) => /^(https?:\/\/|localhost(:\d+)?)/i.test(s) || /^[^\s./]+(\.[^\s./]+)*\.[a-z]{2,}(:\d+)?(\/\S*)?$/i.test(s); // needs a real ending like .com, so "3.5" is a search
const go = (url) => (location.href = url);

function submit(text) {
  text = text.trim();
  if (!text) return;
  if (mode === "bookmarks") {
    const hit = matches(text)[0];
    return hit && go(hit.url);
  }
  if (isUrl(text)) return go(/^https?:\/\//i.test(text) ? text : "https://" + text);
  go(CONFIG.searchUrl + encodeURIComponent(text));
}

const matches = (t) => CONFIG.bookmarks.filter((b) => (b.name + b.url).toLowerCase().includes(t.toLowerCase()));

function show(list) {
  items = list.slice(0, 8);
  active = -1;
  suggest.replaceChildren(...items.map((it) => {
    const li = document.createElement("li");
    li.textContent = it.label;
    li.onmousedown = (e) => { e.preventDefault(); it.url ? go(it.url) : submit(it.label); };
    return li;
  }));
  suggest.hidden = !items.length;
}

async function update() {
  const t = q.value.trim();
  clear.hidden = !q.value;
  if (mode === "bookmarks") {
    const hits = matches(t);
    tiles.forEach((a, i) => a.classList.toggle("dim", !!t && !hits.includes(CONFIG.bookmarks[i])));
    return show(t ? hits.map((b) => ({ label: b.name, url: b.url })) : []);
  }
  tiles.forEach((a) => a.classList.remove("dim"));
  if (!t || isUrl(t)) return show([]);
  const id = ++lastFetch;
  try {
    const r = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(t)}`);
    const [, list] = await r.json();
    if (id === lastFetch && q.value.trim() === t) show(list.map((label) => ({ label })));
  } catch { /* offline or blocked: no suggestions */ }
}

function move(d) {
  if (!items.length) return;
  active = (active + d + items.length + 1) % (items.length + 1) - 1; // -1 = back to what you typed
  [...suggest.children].forEach((li, i) => li.classList.toggle("on", i === active));
}

q.addEventListener("input", update);
q.addEventListener("blur", () => (suggest.hidden = true));
q.addEventListener("focus", () => (suggest.hidden = !items.length));
q.addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229) return; // still picking kanji in the IME: Enter confirms the word, it doesn't search
  if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
  else if (e.key === "Enter") {
    const it = items[active];
    it ? (it.url ? go(it.url) : submit(it.label)) : submit(q.value);
  } else if (e.key === "Escape") {
    mode === "bookmarks" ? setMode("web") : (q.value = "", update());
    q.blur();
  }
});
clear.onclick = () => { q.value = ""; update(); q.focus(); };

// --- Hotkeys (only when not typing, and not while the settings menu is open) ---
document.addEventListener("keydown", (e) => {
  if (e.target.matches?.("input") || body.classList.contains("menu") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === " ") { e.preventDefault(); setMode("web"); q.focus(); }
  else if (e.key === "b") { e.preventDefault(); setMode("bookmarks"); q.focus(); }
  else if (/^[1-9]$/.test(e.key) && CONFIG.bookmarks[e.key - 1]) go(CONFIG.bookmarks[e.key - 1].url);
  else if (e.key === "l") { localStorage.layout = LAYOUTS[(LAYOUTS.indexOf(body.dataset.layout) + 1) % LAYOUTS.length]; setLayout(localStorage.layout); }
  else if (e.key === "f" && FONTS.length) setFont(FONTS[(FONTS.findIndex((f) => f.name === localStorage.font) + 1) % FONTS.length].name);
  else if (e.key === "x") {
    // Two presses within a second, so a stray x doesn't lose the tab.
    if (Date.now() - lastX > 1000) return (lastX = Date.now());
    globalThis.chrome?.tabs ? chrome.tabs.getCurrent((t) => chrome.tabs.remove(t.id)) : window.close();
  }
});
let lastX = 0;

setMode("web");
