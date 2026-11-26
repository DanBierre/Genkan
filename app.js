const $ = (s) => document.querySelector(s);
const q = $("#q"), suggest = $("#suggest"), clear = $("#clear");

// --- Look ---
document.title = CONFIG.title;
$("#message").textContent = CONFIG.message;
// Fonts: a file in /fonts, or a Google Font. The browser only downloads a font once it's shown.
// Each Google Font gets its own link, so a name Google doesn't know only fails by itself,
// and then the font installed on this PC with that name is used instead.
const FONTS = CONFIG.fonts.map((f) => {
  const [src, weight = 400] = f.split(":");
  if (/\.(woff2?|ttf|otf)$/i.test(src)) {
    const name = src.replace(/\.\w+$/, ""), face = new FontFace(name, `url("fonts/${encodeURI(src)}")`);
    document.fonts.add(face);
    face.load().catch(() => console.warn(`Font file not found: fonts/${src}`));
    return { name, weight };
  }
  const link = Object.assign(document.createElement("link"), { rel: "stylesheet" });
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(src)}:wght@${weight}&display=swap`;
  document.head.append(link);
  return { name: src, weight };
});
function setFont(name) {
  const f = FONTS.find((f) => f.name === name) || FONTS[0];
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

// --- Living wallpaper: changes each tab, hour or day (CONFIG.wallpaperChange). Glow and twinkle files share its name. ---
const every = CONFIG.wallpaperChange, hours = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 36e5);
const n = (every === "hour" ? hours : every === "day" ? Math.floor(hours / 24) : +localStorage.wallIndex || 0) % CONFIG.wallpapers.length;
localStorage.wallIndex = n + 1;
const file = CONFIG.wallpapers[n], base = file.replace(/\.\w+$/, "");
$("#wall").style.backgroundImage = `url(wallpapers/${file})`;
$("#glow").style.backgroundImage = `url(wallpapers/${base}-glow.jpg)`;
document.querySelectorAll(".tw").forEach((t, k) => (t.style.backgroundImage = `url(wallpapers/${base}-tw${k}.jpg)`));
CONFIG.motion.forEach((m) => body.classList.add(m));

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
// Rays: each fan gets random gaps, widths and strengths, so it reads as light, not stripes.
const fan = (r = Math.random) => {
  let a = 105, g = "conic-gradient(from 0deg at 30% 0,transparent 0deg";
  while ((a += 2 + r() * 10) < 245) {
    const w = .8 + r() * 5;
    g += `,transparent ${a}deg,rgba(255,215,168,${.04 + r() * .17}) ${a + w / 2}deg,transparent ${a + w}deg`;
    a += w;
  }
  return g + ",transparent 360deg)";
};
document.querySelectorAll("#rays i").forEach((i) => i.style.setProperty("--fan", fan()));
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
  idle = setTimeout(() => { if (document.activeElement !== q && !q.value) body.classList.remove("awake"); }, 12000);
}
addEventListener("pointermove", wake);
addEventListener("keydown", wake);

setLayout(LAYOUTS.includes(localStorage.layout) ? localStorage.layout : CONFIG.layout);

// --- Bookmarks ---
const tiles = CONFIG.bookmarks.map((b, i) => {
  const a = document.createElement("a");
  a.href = b.url;
  a.style.setProperty("--i", i);
  a.innerHTML = `<img alt="" src="https://www.google.com/s2/favicons?sz=64&domain=${new URL(b.url).hostname}"><span></span>`;
  a.querySelector("span").textContent = b.name;
  return a;
});
$("#bookmarks").append(...tiles);

// --- Search ---
let mode = "web"; // or "bookmarks"
let items = [], active = -1, lastFetch = 0;

function setMode(m) {
  mode = m;
  q.placeholder = m === "web" ? CONFIG.searchPlaceholder : CONFIG.bookmarkPlaceholder;
  q.value = "";
  update();
}

const isUrl = (s) => /^(https?:\/\/|localhost(:\d+)?)/i.test(s) || /^[^\s.]+(\.[^\s.]+)+(\/\S*)?$/.test(s);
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

// --- Hotkeys (only when not typing) ---
document.addEventListener("keydown", (e) => {
  if (document.activeElement === q || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === " ") { e.preventDefault(); setMode("web"); q.focus(); }
  else if (e.key === "b") { e.preventDefault(); setMode("bookmarks"); q.focus(); }
  else if (/^[1-9]$/.test(e.key) && CONFIG.bookmarks[e.key - 1]) go(CONFIG.bookmarks[e.key - 1].url);
  else if (e.key === "l") { localStorage.layout = LAYOUTS[(LAYOUTS.indexOf(body.dataset.layout) + 1) % LAYOUTS.length]; setLayout(localStorage.layout); }
  else if (e.key === "f") setFont(FONTS[(FONTS.findIndex((f) => f.name === localStorage.font) + 1) % FONTS.length].name);
  else if (e.key === "x") {
    globalThis.chrome?.tabs ? chrome.tabs.getCurrent((t) => chrome.tabs.remove(t.id)) : window.close();
  }
});

setMode("web");
