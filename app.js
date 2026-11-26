const $ = (s) => document.querySelector(s);
const q = $("#q"), suggest = $("#suggest"), clear = $("#clear");

// --- Look ---
document.title = CONFIG.title;
$("#message").textContent = CONFIG.message;
const font = document.createElement("link");
font.rel = "stylesheet";
font.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(CONFIG.font)}&display=swap`;
document.head.append(font);
document.documentElement.style.setProperty("--font", `"${CONFIG.font}"`);

// --- Layout: config value, or the one you last picked with "l" ---
const LAYOUTS = ["wake", "corner", "rail", "horizon"];
const body = document.body;
function setLayout(l) {
  body.dataset.layout = l;
  body.classList.toggle("wakes", l === "wake" || l === "corner");
  body.classList.toggle("icons", l === "corner" || l === "horizon");
  wake();
}

// --- Living wallpaper: new one each tab, in order. Glow and twinkle files share its name. ---
const n = (+localStorage.wallIndex || 0) % CONFIG.wallpapers.length;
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

// Depth: the nearer the layer, the further it moves with the mouse.
let raf = 0;
addEventListener("pointermove", (e) => {
  if (raf || !body.classList.contains("parallax")) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    [["#par", 28], ["#haze", 55], ["#dust", 90]].forEach(([id, k]) =>
      ($(id).style.transform = `translate3d(${-x * k}px,${-y * k * .6}px,0)`));
  });
});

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
  else if (e.key === "l") { localStorage.layout = LAYOUTS[(LAYOUTS.indexOf(body.dataset.layout) + 1) % LAYOUTS.length]; setLayout(localStorage.layout); }
  else if (e.key === "x") {
    globalThis.chrome?.tabs ? chrome.tabs.getCurrent((t) => chrome.tabs.remove(t.id)) : window.close();
  }
});

setMode("web");
