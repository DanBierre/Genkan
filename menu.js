// Settings menu: press , to open or close. The page steps back into a frame so you see each change live.
// Every pick is saved in this browser (localStorage) and wins over config.js.
// Uses what app.js sets up: TINTS, WALLS, FONTS, LAYOUTS, MOTIONS and the set… functions.
const menu = $("#menu"), stage = $("#stage"), pick = $("#pickwall");
const PRESETS = {
  Still: { on: [], desc: "Just the picture. Nothing moves." },
  Calm: { on: ["drift", "glow", "grain"], desc: "A slow zoom, soft light and a bit of grain." },
  Alive: { on: ["drift", "glow", "twinkle", "haze", "dust", "parallax", "grain"], desc: "The picture breathes. Fog, embers and stars." },
  Everything: { on: MOTIONS, desc: "All eleven layers on. Uses a bit more power." },
};
const SAYS = { drift: "Slow zoom", glow: "Lights breathe", twinkle: "Stars", haze: "Fog drifts", dust: "Embers rise", parallax: "Follows the mouse",
  film: "30 frames a second", grain: "Film grain", meteors: "A rare streak", fly: "Fireflies", shadow: "Cloud shadows" };
const ENGINES = { Google: "https://www.google.com/search?q=", DuckDuckGo: "https://duckduckgo.com/?q=", Bing: "https://www.bing.com/search?q=",
  Brave: "https://search.brave.com/search?q=", Kagi: "https://kagi.com/search?q=", Startpage: "https://www.startpage.com/do/search?q=" };
const KEYS = [[",", "Open or close settings"], ["Space", "Search the web"], ["b", "Search your bookmarks"], ["1–9", "Open that bookmark"],
  ["l", "Next layout"], ["f", "Next font"], ["x", "Close the tab (press twice)"], ["↑ ↓", "Pick a suggestion"], ["Enter", "Go"], ["Esc", "Clear the search, or close settings"]];
const M = { tab: "Look", fine: false, msg: "", bad: false, fontMsg: "", fontBad: false, bm: -1, iq: "", found: [], iconMsg: "", iconBad: false, bmMsg: "", bmBad: false, undo: null };

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const on = (b) => (b ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"');
const preset = () => Object.keys(PRESETS).find((p) => PRESETS[p].on.length === motion.length && PRESETS[p].on.every((m) => motion.includes(m))) || "Custom";
const chips = (stops) => stops
  ? `<span class="chips">${stops.slice(1).map(([r, g, b]) => `<i style="background:rgb(${r},${g},${b})"></i>`).join("")}</span>`
  : `<span class="chips none"><i></i><i></i><i></i><i></i></span>`;

function draw() {
  const p = preset(), every = localStorage.change || CONFIG.wallpaperChange;
  const top = `<div class="top"><nav class="tabs" aria-label="Settings sections">${["Look", "Words", "Search", "Bookmarks", "Keys"]
    .map((t) => `<button data-tab="${t}"${on(t === M.tab)}>${t}</button>`).join("")}</nav><button class="x" data-close="1">Done · Esc</button></div>`;
  const reset = `<section class="reset"><button data-reset="1">Reset to config.js</button>Pictures and fonts you added stay.</section>`;
  const field = (k, label) => `<label class="field"><span>${label}</span><input data-k="${k}" value="${esc(CONFIG[k])}" placeholder="${esc(DEFAULTS[k])}" autocomplete="off" spellcheck="false"></label>`;
  const typed = `<p class="desc soft">Changes show as you type. Leave one empty to go back to config.js.</p>`;
  if (M.tab === "Bookmarks") return `${top}<div class="side">${drawIcons()}</div>`;
  if (M.tab === "Words") return `${top}<div class="side"><section><h3>Words</h3>${field("title", "Tab title")}${field("message", "Message")}${typed}</section>${reset}</div>`;
  if (M.tab === "Search") return `${top}<div class="side">
    <section><h3>Search with</h3><div class="tints">${Object.entries(ENGINES).map(([n, u]) => `<button data-engine="${n}"${on(u === CONFIG.searchUrl)}>${n}</button>`).join("")}</div>
      ${field("searchUrl", "Or your own: the link up to where the search words go")}<p class="msgline" aria-live="polite"></p></section>
    <section><h3>Hints in the search box</h3>${field("searchPlaceholder", "Search")}${field("bookmarkPlaceholder", "Bookmark search (press b)")}${typed}</section>${reset}</div>`;
  if (M.tab === "Keys") return `${top}<div class="side"><section><h3>Keys</h3><dl class="keys">${KEYS.map(([k, s]) => `<dt><kbd>${k}</kbd></dt><dd>${s}</dd>`).join("")}</dl>
    <p class="desc soft">They work when you're not typing in the search box.</p></section></div>`;
  return `${top}
  <div class="under"><div class="head"><div class="seg"><span class="soft">Next wallpaper shows</span>${["tab", "hour", "day"]
    .map((c) => `<button data-change="${c}"${on(c === every)}>each ${c}</button>`).join("")}</div>
    <p class="msgline${M.bad ? " bad" : ""}" aria-live="polite">${esc(M.msg)}</p></div>
    <div class="strip">${WALLS.map((w, i) => `<button data-wall="${i}" aria-pressed="${i === wallNow}" aria-label="Wallpaper ${i + 1}"></button>`).join("")}<button class="add" data-add="1">+ Add your own</button></div></div>
  <div class="side">
    <section><h3>Tint</h3><div class="tints">${Object.entries(TINTS)
      .map(([n, [ja, stops]]) => `<button data-tint="${n}"${on(n === tint)}>${chips(stops)}${n}${ja ? ` <i lang="ja">${ja}</i>` : ""}</button>`).join("")}</div></section>
    <section><h3>Layout</h3><div class="seg">${LAYOUTS.map((l) => `<button data-layout="${l}"${on(l === body.dataset.layout)}>${cap(l)}</button>`).join("")}</div></section>
    <section><h3>Motion</h3><div class="seg">${[...Object.keys(PRESETS), ...(p === "Custom" ? ["Custom"] : [])]
      .map((k) => `<button data-preset="${k}"${on(k === p)}>${k}</button>`).join("")}</div>
      <p class="desc soft">${p === "Custom" ? `Your own mix: ${motion.length} of ${MOTIONS.length} on.` : PRESETS[p].desc}</p>
      <div class="seg" style="margin-top:.5rem"><button data-fine="1" aria-expanded="${M.fine}">${M.fine ? "Hide fine-tune" : "Fine-tune"}</button></div>
      ${M.fine ? `<div class="fine">${MOTIONS.map((m) => `<button class="sw" role="switch" aria-checked="${motion.includes(m)}" data-m="${m}" title="${SAYS[m]}"><span class="track"></span>${cap(m)}</button>`).join("")}</div>` : ""}</section>
    <section><h3>Opening</h3><div class="seg">${Object.entries(LOADS).map(([k, n]) => `<button data-load="${k}"${on(k === body.dataset.load)}>${n}</button>`).join("")}</div>
      <p class="desc soft">How the picture comes up when you open a tab. Click one to see it.</p></section>
    <section><h3>Font</h3><div class="fonts">${FONTS.map((f, i) => `<button data-font="${i}"${on(f.name === localStorage.font)}><span style="font-family:'${esc(f.name)}';font-weight:${esc(f.weight)}">${esc(CONFIG.message)}</span><small>${esc(f.name)}</small></button>`).join("")}</div>
      <form class="addfont"><input name="f" placeholder="Add your own: a Google Font name" aria-label="Add a font" autocomplete="off" spellcheck="false"><button>Add</button></form>
      <p class="msgline${M.fontBad ? " bad" : ""}" aria-live="polite">${esc(M.fontMsg)}</p></section>
    ${reset}
  </div>`;
}

// Bookmark icons: the site's own favicons, plus a search over Iconify's free sets (brand logos and 200k+ icons).
// Pasting a picture URL into the search works too.
const host = (url) => new URL(url).hostname;
const ICON_NAMES = {}; // search result picture → "set:name", for the hover title
const siteIcons = (url) => [autoIcon(url), `https://icons.duckduckgo.com/ip3/${host(url)}.ico`, `https://${host(url)}/apple-touch-icon.png`, `https://${host(url)}/favicon.ico`];
function drawIcons() {
  const list = `<section><h3>Icons</h3><div class="bms">${CONFIG.bookmarks.map((b, i) =>
    `<button data-bm="${i}"${on(i === M.bm)}><img alt="" src="${esc(ICONS[b.url] || autoIcon(b.url))}">${esc(b.name)}</button>`).join("")}</div>
    ${M.bm < 0 ? `<p class="desc soft">Pick a bookmark to change its icon.</p>` : ""}</section>`;
  if (M.bm < 0) return list;
  const b = CONFIG.bookmarks[M.bm], now = ICONS[b.url] || autoIcon(b.url);
  const grid = (srcs) => `<div class="icongrid">${srcs.map((s) => `<button data-icon="${esc(s)}"${on(s === now)} title="${esc(ICON_NAMES[s] || s.match(/design\/([^/]+)\/([^.]+)/)?.slice(1).join(":") || s)}"><img alt="" src="${esc(s)}"></button>`).join("")}</div>`;
  return `${list}<section><h3>From ${esc(host(b.url))}</h3>${grid([b.icon, ...siteIcons(b.url)].filter(Boolean))}</section>
    <section><h3>Search logos and icons</h3><form class="addfont iconsearch"><input name="s" value="${esc(M.iq)}" placeholder="A word, a brand, or a picture URL" aria-label="Search icons" autocomplete="off" spellcheck="false"><button>Search</button></form>
    <p class="msgline${M.iconBad ? " bad" : ""}" aria-live="polite">${esc(M.iconMsg)}</p>${grid(M.found)}</section>`;
}
async function findIcons(text, focus) {
  Object.assign(M, { iq: text, found: [], iconMsg: "Looking…", iconBad: false });
  render(focus);
  if (/^https?:\/\//.test(text)) Object.assign(M, { found: [text], iconMsg: "Your own picture. Click it to use it." });
  else try {
    const r = await (await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(text)}&limit=120`)).json();
    // One request per icon set, not per icon: 120 single .svg loads at once get "429 too many requests" and show as broken pictures.
    const sets = {};
    r.icons.forEach((id) => { const [p, n] = id.split(":"); (sets[p] ||= []).push(n); });
    const svgs = {};
    await Promise.all(Object.entries(sets).map(async ([p, names]) => {
      const d = await (await fetch(`https://api.iconify.design/${p}.json?icons=${names.join(",")}`)).json();
      for (const [n, i] of Object.entries(d.icons || {})) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${i.left || 0} ${i.top || 0} ${i.width || d.width || 16} ${i.height || d.height || 16}" color="#efece4">${i.body}</svg>`;
        svgs[`${p}:${n}`] = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      }
    }));
    M.found = r.icons.filter((id) => svgs[id]).map((id) => { ICON_NAMES[svgs[id]] = id; return svgs[id]; });
    M.iconMsg = M.found.length ? `${M.found.length} found. Try another word for more.` : `Nothing for "${text}". Try a shorter word.`;
  } catch { Object.assign(M, { iconMsg: "Couldn't reach the icon search. Check the internet.", iconBad: true }); }
  render(focus);
}

// Thumbnails get the tint baked in too, so the strip matches the page.
function paintStrip() {
  menu.querySelectorAll("[data-wall]").forEach(async (b) => {
    const src = await srcOf(WALLS[b.dataset.wall]);
    if (src) b.style.backgroundImage = `url("${await bake(src, tint, 256)}")`;
  });
}

function render(focus) {
  const side = menu.querySelector(".side"), sc = side?.scrollTop, strip = menu.querySelector(".strip")?.scrollLeft;
  menu.innerHTML = draw();
  if (sc) menu.querySelector(".side").scrollTop = sc;
  if (strip) menu.querySelector(".strip").scrollLeft = strip;
  paintStrip();
  if (focus) menu.querySelector(focus)?.focus();
}

function toggle(open = !body.classList.contains("menu")) {
  body.classList.toggle("menu", open);
  menu.inert = !open;
  stage.inert = open;
  if (open) {
    q.blur();
    M.msg = M.fontMsg = "";
    // Fetch the search engine icons now, so the Search tab doesn't wait on Google for them.
    toggle.warm ||= Object.values(ENGINES).map((u) => Object.assign(new Image(), { src: autoIcon(u) }));
    render(`[data-tab="${M.tab}"]`);
  } else $("#gear").focus(); // back where you came from, so Tab carries on from the gear
  wake();
}

function say(text, bad = false) { M.msg = text; M.bad = bad; }

menu.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.form) return;
  const d = b.dataset, key = Object.keys(d)[0];
  say("");
  M.fontMsg = "";
  if (d.close) return toggle(false);
  if (d.add) return pick.click();
  if (d.reset) {
    ["font", "layout", "tint", "motion", "change", "load", "words", "icons", "bookmarks", "night"].forEach((k) => localStorage.removeItem(k));
    return location.reload();
  }
  if (d.backup) return saveBackup();
  if (d.restore) return loadBackup.click();
  if (d.night) {
    if (d.night === "off") localStorage.night = "off"; else localStorage.removeItem("night");
    // Show the night look for a few seconds, so it can be seen in the day.
    clearTimeout(peekTimer);
    body.classList.add("peek");
    body.classList.toggle("night", d.night === "on");
    peekTimer = setTimeout(() => { body.classList.remove("peek"); tick(); }, 4000);
  }
  if (d.tab) M.tab = d.tab;
  else if (d.change) { localStorage.change = d.change; say(d.change === "tab" ? "A new one every time you open a tab." : `A new one each ${d.change}.`); }
  else if (d.wall) { localStorage.wallIndex = +d.wall + 1; showWall(+d.wall); }
  else if (d.tint) { setTint(d.tint).then(paintStrip); }
  else if (d.layout) { localStorage.layout = d.layout; setLayout(d.layout); }
  else if (d.preset && d.preset !== "Custom") saveMotion(PRESETS[d.preset].on);
  else if (d.fine) M.fine = !M.fine;
  else if (d.load) setLoad(d.load, true);
  else if (d.m) saveMotion(motion.includes(d.m) ? motion.filter((m) => m !== d.m) : [...motion, d.m]);
  else if (d.font) setFont(FONTS[d.font].name);
  else if (d.bm) { M.bmMsg = ""; if (+d.bm !== M.bm) return pickBm(+d.bm); M.bm = -1; }
  else if (d.bmadd) { M.bmMsg = ""; M.bm = M.bm === -2 ? -1 : -2; if (M.bm === -2) return render('[name="link"]'); }
  else if (d.move) {
    const BM = CONFIG.bookmarks, j = M.bm + +d.move;
    if (j < 0 || j >= BM.length) return;
    [BM[M.bm], BM[j]] = [BM[j], BM[M.bm]];
    M.bm = j;
    saveBookmarks();
  } else if (d.remove) {
    M.undo = { b: CONFIG.bookmarks.splice(M.bm, 1)[0], i: M.bm };
    M.bm = -1;
    saveBookmarks();
    return render("[data-undo]");
  } else if (d.undo) {
    CONFIG.bookmarks.splice(M.undo.i, 0, M.undo.b);
    saveBookmarks();
    const i = M.undo.i;
    M.undo = null;
    return pickBm(i);
  } else if (d.icon) {
    const b = CONFIG.bookmarks[M.bm];
    if (d.icon === (b.icon || autoIcon(b.url))) delete ICONS[b.url]; else ICONS[b.url] = d.icon;
    localStorage.icons = JSON.stringify(ICONS);
    tiles[M.bm].querySelector("img").src = d.icon;
  } else if (d.engine) setWord("searchUrl", ENGINES[d.engine]);
  render(`[data-${key}="${d[key]}"]`);
});
let peekTimer;
// --- Backup: every setting in one .json file. Pictures live in IndexedDB and are left out, so their list and place stay as they are here.
const NOT_IN_BACKUP = ["addedWalls", "wallIndex"];
function saveBackup() {
  const settings = Object.fromEntries(Object.entries(localStorage).filter(([k]) => !NOT_IN_BACKUP.includes(k)));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ tobira: 1, saved: new Date().toISOString(), settings }, null, 2)], { type: "application/json" }));
  a.download = `tobira-settings-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  say("Saved. It's in your downloads.");
}
const loadBackup = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
loadBackup.addEventListener("change", async () => {
  const file = loadBackup.files[0];
  loadBackup.value = "";
  if (!file) return;
  let s;
  try { const j = JSON.parse(await file.text()); s = j.tobira && j.settings; } catch {}
  if (!s || typeof s !== "object" || Object.values(s).some((v) => typeof v !== "string")) return say("That file isn't a Tobira settings file.", true);
  // Swap all settings for the file's, but keep this browser's pictures.
  Object.keys(localStorage).filter((k) => !NOT_IN_BACKUP.includes(k)).forEach((k) => localStorage.removeItem(k));
  Object.entries(s).filter(([k]) => !NOT_IN_BACKUP.includes(k)).forEach(([k, v]) => localStorage.setItem(k, v));
  location.reload();
});

// --- Bookmark editor: the whole list is saved in this browser and replaces config.js's (Reset everything goes back) ---
function saveBookmarks() {
  const s = JSON.stringify(CONFIG.bookmarks);
  if (s === JSON.stringify(DEFAULTS.bookmarks)) localStorage.removeItem("bookmarks"); else localStorage.bookmarks = s;
  drawTiles();
}
function pickBm(i) {
  M.bm = i;
  return findIcons(host(CONFIG.bookmarks[i].url).replace(/^(www|app)\./, "").split(".")[0], `[data-bm="${i}"]`);
}
// "jisho.org" or a full https:// link → a clean link, or "" when it isn't one.
const toUrl = (v) => {
  if (!isUrl(v)) return "";
  try { return new URL(/^https?:\/\//i.test(v) ? v : "https://" + v).href; } catch { return ""; }
};
const BAD_LINK = "That doesn't look like a link. Try something like jisho.org";
function editBm(k, v) {
  const b = CONFIG.bookmarks[M.bm], line = menu.querySelector(".bmline");
  if (k === "name") b.name = v || host(b.url);
  else {
    const url = toUrl(v);
    line.textContent = url ? "" : BAD_LINK;
    line.classList.toggle("bad", !url);
    if (!url) return;
    if (ICONS[b.url]) { ICONS[url] = ICONS[b.url]; delete ICONS[b.url]; localStorage.icons = JSON.stringify(ICONS); }
    b.url = url;
  }
  saveBookmarks();
  const row = menu.querySelector(`[data-bm="${M.bm}"]`);
  row.querySelector("span").textContent = b.name;
  row.querySelector("img").src = pic(b);
}
// Drag a bookmark onto another one to put it there.
let dragFrom = -1;
menu.addEventListener("dragstart", (e) => {
  const t = e.target.closest?.("[data-bm]");
  if (!t) return;
  dragFrom = +t.dataset.bm;
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("text/plain", "");
  t.classList.add("dragging");
});
menu.addEventListener("dragover", (e) => { if (dragFrom >= 0 && e.target.closest?.("[data-bm]")) e.preventDefault(); });
menu.addEventListener("dragend", () => { dragFrom = -1; menu.querySelector(".dragging")?.classList.remove("dragging"); });
menu.addEventListener("drop", (e) => {
  const t = e.target.closest?.("[data-bm]"), BM = CONFIG.bookmarks;
  if (!t || dragFrom < 0) return;
  e.preventDefault();
  const to = +t.dataset.bm, sel = BM[M.bm];
  BM.splice(to, 0, BM.splice(dragFrom, 1)[0]);
  if (sel) M.bm = BM.indexOf(sel);
  dragFrom = -1;
  saveBookmarks();
  render(`[data-bm="${to}"]`);
});

// Words and Search: saved as you type. An empty box or the config.js value drops the override.
function setWord(k, v) {
  v = v.trim();
  const saved = stored("words", {});
  if (v && v !== DEFAULTS[k]) saved[k] = v; else delete saved[k];
  localStorage.words = JSON.stringify(saved);
  CONFIG[k] = v || DEFAULTS[k];
  document.title = CONFIG.title;
  $("#message").textContent = CONFIG.message;
  menu.querySelectorAll(".fontrow span").forEach((s) => (s.textContent = sample()));
  q.placeholder = mode === "web" ? CONFIG.searchPlaceholder : CONFIG.bookmarkPlaceholder;
}
menu.addEventListener("input", (e) => {
  const k = e.target.dataset.k, v = e.target.value.trim();
  if (e.target.dataset.bk) return editBm(e.target.dataset.bk, v);
  if (!k) return;
  if (k !== "searchUrl") return setWord(k, v);
  const bad = v && !/^https?:\/\/\S+$/.test(v), line = e.target.closest("section").querySelector(".msgline");
  line.textContent = bad ? "That needs to be a link starting with https://" : "";
  line.classList.toggle("bad", !!bad);
  if (bad) return;
  setWord(k, v);
  menu.querySelectorAll("[data-engine]").forEach((b) => {
    const now = ENGINES[b.dataset.engine] === CONFIG.searchUrl;
    b.classList.toggle("on", now);
    b.setAttribute("aria-pressed", now);
  });
});
function saveMotion(list) {
  localStorage.motion = list.join(" ");
  setMotion(list);
}

// Clicking the small page closes the menu.
stage.addEventListener("click", () => body.classList.contains("menu") && toggle(false));

pick.addEventListener("change", async () => {
  const f = pick.files[0];
  pick.value = "";
  if (!f) return;
  if (!f.type.startsWith("image/")) say("That file isn't a picture. Try a JPG or PNG.", true);
  else {
    try {
      await addWall(f);
      localStorage.wallIndex = WALLS.length;
      say("Added. It's saved in this browser, so it'll be here next time.");
    } catch { say("Couldn't save that picture. The browser might be out of room.", true); }
  }
  render('[data-add="1"]');
  menu.querySelector(".strip").scrollLeft = 1e6;
});

// A font counts as found when text in it measures differently from the fallback fonts.
function fontFound(name) {
  const g = document.createElement("canvas").getContext("2d"), t = "今日は何をしますか Aa Bb 0123";
  return ["monospace", "serif"].some((fb) => {
    g.font = `20px ${fb}`;
    const w = g.measureText(t).width;
    g.font = `20px "${name}", ${fb}`;
    return g.measureText(t).width !== w;
  });
}
menu.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (e.target.classList.contains("addbm")) {
    const f = e.target.elements, url = toUrl(f.link.value.trim());
    if (!url) { Object.assign(M, { bmMsg: BAD_LINK, bmBad: true }); return render('[name="link"]'); }
    CONFIG.bookmarks.push({ name: f.bname.value.trim() || cap(host(url).replace(/^(www|app)\./, "").split(".")[0]), url });
    Object.assign(M, { bmMsg: "Added. Change its name or icon here.", bmBad: false });
    saveBookmarks();
    return pickBm(CONFIG.bookmarks.length - 1);
  }
  if (e.target.classList.contains("iconsearch")) {
    const t = e.target.s.value.trim();
    return t && findIcons(t, ".iconsearch input");
  }
  const text = e.target.f.value.trim();
  if (!text) return;
  const f = loadFont(text);
  if (FONTS.some((x) => x.name === f.name)) {
    f.link?.remove();
    setFont(f.name);
  } else {
    M.fontMsg = "Looking for it…"; M.fontBad = false;
    render(".addfont input");
    if (f.link) await new Promise((ok) => { f.link.onload = f.link.onerror = ok; });
    await document.fonts.load(`20px "${f.name}"`, "今日はAa").catch(() => {});
    if (!fontFound(f.name)) {
      f.link?.remove();
      if (f.face) document.fonts.delete(f.face);
      M.fontMsg = `Couldn't find "${text}". Check the spelling on fonts.google.com, or put the file in /fonts.`;
      M.fontBad = true;
      return render(".addfont input");
    }
    FONTS.push(f);
    localStorage.fonts = JSON.stringify([...stored("fonts", []), text]);
    setFont(f.name);
  }
  M.fontMsg = `${f.name} is in. Press f on the page to flick through fonts.`; M.fontBad = false;
  render(`[data-font="${FONTS.findIndex((x) => x.name === f.name)}"]`);
});

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const open = body.classList.contains("menu");
  if (e.key === "Escape" && open) { e.preventDefault(); toggle(false); }
  else if (e.key === "," && !e.target.matches?.("input")) { e.preventDefault(); toggle(); }
});

$("#gear").addEventListener("click", () => toggle(true));
// Hide icon choices that fail to load. (An onerror="" attribute is blocked in the extension, so listen here.)
menu.addEventListener("error", (e) => e.target.closest?.(".icongrid button")?.setAttribute("hidden", ""), true);
