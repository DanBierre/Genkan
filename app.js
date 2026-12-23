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
const WORDS = ["title", "message", "searchPlaceholder", "searchUrl"];
Object.entries(stored("words", {})).forEach(([k, v]) => {
  if (WORDS.includes(k) && typeof v === "string" && (k !== "searchUrl" || /^https?:\/\//i.test(v))) CONFIG[k] = v;
});
document.title = CONFIG.title;
$("#message").textContent = CONFIG.message;
// Saves a setting (null removes it). When the browser's storage is full the change still shows,
// it just isn't kept, and the settings menu says so (save.full).
// save.off: the ?welcome test shows picks live but keeps nothing. save.after: told when a key really changed (sync).
// save.undo: told the old and new values, so the settings menu can put the old one back (Ctrl+Z).
function save(k, v) {
  if (save.off) return;
  const was = localStorage.getItem(k);
  try { v == null ? localStorage.removeItem(k) : (localStorage[k] = v); }
  catch { return void (save.full = "Couldn't save that. The browser's storage is full."); }
  const now = localStorage.getItem(k);
  if (now !== was) save.after?.(k), save.undo?.(k, was, now);
}
// Fonts: a file in /fonts, or a Google Font. Each Google Font gets its own link, so a name Google
// doesn't know only fails by itself, and then the font installed on this PC with that name is used instead.
// Nothing is fetched until use(): the page needs one font, the Text tab needs the rest.
// The starting font ships in /fonts, so a plain new tab asks nobody for it. That file only has Latin letters (its licence
// is fonts/OFL.txt). Google's copy has the rest, like Japanese, and is fetched once there's text that needs it (moreFont).
const SHIPPED = { "M PLUS 1:200": "MPLUS1-Latin-200.woff2" };
const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const BEYOND = new RegExp(`(?![${LATIN.replace(/U\+(\w+)(?:-(\w+))?,? ?/g, (_, a, b) => `\\u${a}` + (b ? `-\\u${b}` : ""))}])\\p{L}`, "u"); // a letter it doesn't have
function moreFont(text) {
  const f = FONTS.find((f) => f.name === setFont.now);
  if (f?.face && f.link && !f.link.isConnected && BEYOND.test(text)) document.head.append(f.link);
}
document.addEventListener("input", (e) => moreFont(e.target.value || ""));
function loadFont(f) {
  const [src, w] = f.split(":"), weight = /^[1-9]00$/.test(w) ? w : 400;
  if (/\.(woff2?|ttf|otf)$/i.test(src)) {
    const name = src.replace(/\.\w+$/, "");
    return { name, weight, src, face: new FontFace(name, `url("fonts/${encodeURI(src)}")`) };
  }
  const link = Object.assign(document.createElement("link"), { rel: "stylesheet" });
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(src)}:wght@${weight}&display=swap`;
  const file = SHIPPED[`${src}:${weight}`];
  return { name: src, weight, link, src: file, face: file && new FontFace(src, `url("fonts/${file}")`, { weight: `${weight}`, unicodeRange: LATIN }) };
}
function use(f) {
  if (f.link && !f.face && !f.link.isConnected) document.head.append(f.link);
  if (f.face && f.face.status === "unloaded") {
    document.fonts.add(f.face);
    f.face.load().catch(() => (f.link ? document.head.append(f.link) : console.warn(`Font file not found: fonts/${f.src}`)));
  }
  return f;
}
// The same name twice (say a new weight added in the menu): the later one wins.
const FONTS = [];
[...CONFIG.fonts, ...stored("fonts", []).filter((f) => typeof f === "string")].map((f) => f.replace(/["'\\;{}<>]/g, "")).filter(Boolean).map(loadFont)
  .forEach((f) => { const i = FONTS.findIndex((x) => x.name === f.name); i < 0 ? FONTS.push(f) : (FONTS[i] = f); });
// The menu's own font, for when there's no font at all. Added here, not in index.html, so it never holds up the page.
if (!FONTS.length) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500&display=swap" }));
// On load it isn't saved: a font only counts as picked when someone picks it, so a fresh computer has nothing to sync over yours.
function setFont(name, boot) {
  const f = FONTS.find((f) => f.name === name) || FONTS[0];
  if (!f) return;
  use(f);
  setFont.now = f.name;
  moreFont($("main").textContent + q.value);
  if (!boot) save("font", f.name);
  const root = document.documentElement, ready = fontReady(f);
  const apply = () => {
    if (setFont.now !== f.name) return; // a newer pick came in while this one loaded
    root.style.setProperty("--font", `"${f.name}"`);
    root.style.setProperty("--weight", f.weight);
  };
  // First paint: the text waits (briefly) for its font, so it doesn't show in a stand-in font and then jump.
  if (boot) { apply(); root.classList.add("fontwait"); return ready.then(() => root.classList.remove("fontwait")); }
  // Later picks wait for the font too, so the text swaps once, straight to the new font.
  ready.then(() => {
    const m = document.getElementById("menu");
    if (!m || !document.body.classList.contains("menu") || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    // The menu uses the font too: it fades down, the font swaps at the dip, then it fades back.
    m.classList.remove("fontswap"); void m.offsetWidth; m.classList.add("fontswap");
    clearTimeout(setFont.a); clearTimeout(setFont.b);
    setFont.a = setTimeout(apply, 160);
    setFont.b = setTimeout(() => m.classList.remove("fontswap"), 520);
  });
}
// Done when the font can draw, or after 800ms, whichever comes first.
function fontReady(f) {
  const css = f.link?.isConnected && !f.link.sheet ? new Promise((ok) => { f.link.addEventListener("load", ok); f.link.addEventListener("error", ok); }) : Promise.resolve();
  return Promise.race([css.then(() => document.fonts.load(`${f.weight} 1em "${f.name}"`)).catch(() => {}), new Promise((ok) => setTimeout(ok, 800))]);
}
setFont(localStorage.font, true);

// --- Layout: config value, or the one you last picked with "l" ---
const LAYOUTS = ["wake", "corner", "rail", "horizon"];
const body = document.body;
function setLayout(l) {
  body.dataset.layout = l;
  body.classList.toggle("wakes", l === "wake" || l === "corner");
  bmLook();
  wake();
}

// --- Living wallpaper: changes each tab, hour or day. Glow and twinkle files share its name. ---
// Pictures added in the menu live in this browser (IndexedDB). They have no glow or twinkle layers.
const idb = (mode, fn, store = "walls") => new Promise((ok, no) => {
  const r = indexedDB.open("tobira", 2); // old name kept so saved wallpapers survive the rename
  r.onupgradeneeded = () => ["walls", "tints"].forEach((s) => r.result.objectStoreNames.contains(s) || r.result.createObjectStore(s, { autoIncrement: s === "walls" }));
  r.onerror = () => no(r.error);
  r.onblocked = () => no(new Error("An older Genkan tab still has the database open")); // reload old tabs once
  r.onsuccess = () => {
    const db = r.result;
    try {
      const t = db.transaction(store, mode), req = fn(t.objectStore(store));
      t.oncomplete = () => { db.close(); ok(req.result); };
      t.onerror = t.onabort = () => { db.close(); no(t.error || new Error("Saving was stopped")); };
    } catch (e) { db.close(); no(e); } // a full disk or a bad value throws here instead of in a callback
  };
});
// The shipped pictures can't be deleted from the extension, so "removing" one hides it by file name (hiddenWalls, which syncs).
const DEFAULT_WALLS = CONFIG.wallpapers.map((f) => ({ file: f, src: `wallpapers/${f}`, base: `wallpapers/${f.replace(/\.\w+$/, "")}` }));
const WALLS = [
  ...DEFAULT_WALLS.filter((w) => !stored("hiddenWalls", []).includes(w.file)),
  ...stored("addedWalls", []).map((id) => ({ id })),
];
// All hidden on another computer, and no pictures of your own here: show them anyway. Any you remove then are only
// remembered here (hiddenHere), so the other computer's list stays as it is.
const borrowed = !WALLS.length;
if (borrowed) WALLS.push(...DEFAULT_WALLS.filter((w) => !stored("hiddenHere", []).includes(w.file)));
if (!WALLS.length) WALLS.push(...DEFAULT_WALLS);
const every = () => localStorage.change || CONFIG.wallpaperChange; // tab | hour | day | keep
const nameOf = (w) => String(w.file ?? w.id);
// Picture i is the one on now (see nextWall in firstrun.js).
function wallOn(i) { save("wallIndex", i + 1); save("wallSlot", slotOf(every()) || null); save("wallShown", nameOf(WALLS[i])); }
// Number i shows on the next load of this page, whatever the setting. By number only: an undo may be about to change the list.
function wallStay(i) { save("wallIndex", every() === "keep" || slotOf(every()) ? i + 1 : i); save("wallSlot", slotOf(every()) || null); save("wallShown", null); }
const n = nextWall(every(), localStorage.wallIndex, localStorage.wallSlot, slotOf(every()), WALLS.length, WALLS.findIndex((w) => nameOf(w) === localStorage.wallShown));
wallOn(n);

// Tint: one colour grade for every wallpaper. Five colour stops from dark to light,
// baked into the pictures with a canvas once, so the moving layers stay cheap.
const TINTS = {
  None: null,
  Amber: [[16, 16, 18], [42, 40, 38], [138, 127, 114], [232, 130, 95], [239, 236, 228]],
  Moon: [[12, 14, 20], [34, 40, 52], [112, 124, 140], [150, 180, 215], [236, 240, 246]],
  Sakura: [[18, 14, 18], [46, 36, 44], [140, 118, 124], [232, 150, 170], [246, 236, 238]],
  Matcha: [[14, 16, 14], [36, 42, 36], [118, 128, 108], [176, 196, 120], [238, 240, 224]],
  Dusk: [[16, 12, 26], [44, 32, 60], [130, 100, 130], [240, 120, 80], [250, 226, 200]],
  Ink: [[14, 14, 14], [40, 40, 40], [128, 128, 128], [180, 180, 180], [240, 240, 240]],
};
const AT = [0, .4, .7, .88, 1]; // where each stop sits, from black (0) to white (1)
let tint = [localStorage.tint, CONFIG.tint].find((t) => Object.hasOwn(TINTS, t || "")) || "None";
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
// Kept tints are tied to this version, so a new release with new pictures never shows an old tinted copy.
// Each load clears other versions' copies and full-size copies in tints you've moved off. Small thumbnails stay.
const V = globalThis.chrome?.runtime?.getManifest?.().version || "dev";
idb("readwrite", (s) => {
  const r = s.openCursor();
  r.onsuccess = () => {
    const c = r.result;
    if (!c) return;
    const [v, , name, width] = String(c.key).split("|");
    if (v !== V || (width === "0" && name !== tint)) c.delete();
    c.continue();
  };
  return r;
}, "tints").catch(() => {});
// A tinted copy of a picture. Give a width for a small thumbnail.
// Glow and twinkle layers are screened on top, so their black must stay black:
// a tinted black there is a full-screen sheet that pulses with the animation (the old flicker).
function bake(url, name, width, onTop) {
  const stops = TINTS[name] && onTop ? [[0, 0, 0], ...TINTS[name].slice(1)] : TINTS[name], key = `${url}|${name}|${width || 0}`;
  if (!stops && !width) return Promise.resolve(url);
  if (!baked.has(key)) baked.set(key, (async () => {
    // Tinting a full picture takes about a second, so the result is kept between page loads.
    // Added pictures get a new blob: address each load, so they're not kept.
    const keep = !url.startsWith("blob:"), at = `${V}|${key}|${stops}`;
    const hit = keep && (await idb("readonly", (s) => s.get(at), "tints").catch(() => null));
    if (hit) return URL.createObjectURL(hit);
    const img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const w = width || img.naturalWidth, h = Math.round(img.naturalHeight * w / img.naturalWidth);
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingQuality = "high"; // shrinking a big picture on "low" turns the stars into speckles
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
    if (blob) Object.assign(w, { src: URL.createObjectURL(blob), video: blob.type.startsWith("video/") });
  }
  return w.src;
}
// A video's first moment as a picture, for the strip, the colour swatches and the check when one is added.
// Null if the browser can't play the video. A failed try isn't kept, so it's tried again next time.
const MAX_VIDEO = 50 * 1024 * 1024;
function stillOf(w) {
  return (w.still ??= (async () => {
    const v = Object.assign(document.createElement("video"), { muted: true, preload: "auto" });
    try {
      v.src = await srcOf(w);
      await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; setTimeout(no, 8000); });
      v.currentTime = Math.min(.1, v.duration / 2 || 0);
      await new Promise((ok) => { v.onseeked = ok; setTimeout(ok, 2000); });
      const k = Math.min(1, 1920 / v.videoWidth), c = Object.assign(document.createElement("canvas"), { width: Math.round(v.videoWidth * k), height: Math.round(v.videoHeight * k) });
      if (!c.width || !c.height) throw 0;
      c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      return URL.createObjectURL(await new Promise((ok) => c.toBlob(ok, "image/jpeg", .85)));
    } finally { v.removeAttribute("src"); v.load(); } // let go of the file
  })().catch(() => { delete w.still; return null; }));
}
const vid = $("#vid");
// The video only plays while you can see it, and never with reduced motion on (the still frame shows instead).
function syncVid() {
  const go = body.classList.contains("isvid") && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  go ? vid.play().catch(() => {}) : vid.pause();
}
document.addEventListener("visibilitychange", syncVid);
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", syncVid);
// A picture whose file is missing, or a video that won't play any more, gives way to one that works, not a black page.
function nextGood() {
  WALLS[wallNow].gone = true;
  if (WALLS.every((w) => w.gone)) WALLS.push(...DEFAULT_WALLS);
  return showWall(WALLS.findIndex((w) => !w.gone));
}
vid.addEventListener("error", () => { if (WALLS[wallNow]?.video && vid.hasAttribute("src")) nextGood(); });
// The tint can't be baked into a moving picture, so a video gets it live: an SVG filter turns each pixel to
// its brightness, then looks that up in the same colour table the pictures are baked with.
function vidTint() {
  const stops = TINTS[tint];
  if (!stops) return (vid.style.filter = "");
  const t = lutOf(stops), at = [...Array(16).keys()].map((i) => i * 16).concat(255);
  const row = ".2109 .7148 .0742 0 0 ";
  const fn = (ch, c) => `<feFunc${ch} type="table" tableValues="${at.map((v) => (t[v * 3 + c] / 255).toFixed(3)).join(" ")}"/>`;
  let f = $("#vtint");
  if (!f) document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="vtint" color-interpolation-filters="sRGB"></filter></svg>`), (f = $("#vtint"));
  f.innerHTML = `<feColorMatrix type="matrix" values="${row.repeat(3)}0 0 0 1 0"/><feComponentTransfer>${fn("R", 0)}${fn("G", 1)}${fn("B", 2)}</feComponentTransfer>`;
  vid.style.filter = "url(#vtint)";
}
// What a wallpaper looks like as a picture: itself, or a video's still frame.
const picOf = async (w) => (await srcOf(w)) && (w.video ? stillOf(w) : w.src);
async function showWall(i = wallNow) {
  const w = WALLS[i], id = ++showing;
  if (!w) return;
  wallNow = i;
  // A video goes straight on, with no picture under it, so a new tab doesn't wait for a still frame.
  if (!(await srcOf(w))) return id === showing ? nextGood() : undefined;
  const pic = !w.video && w.src;
  // Glow and twinkle pictures only load when those layers are on.
  const want = (m, x) => w.base && motion.includes(m) && `${w.base}${x}.jpg`;
  const urls = [pic, want("glow", "-glow"), ...["-tw0", "-tw1", "-tw2"].map((x) => want("twinkle", x))];
  const jobs = urls.map((u, k) => u && bake(u, tint, 0, k > 0));
  // First view: show the picture as soon as it's tinted. The glow and twinkle layers fill in when they're ready.
  const first = !$("#scene").classList.contains("lit");
  const out = first ? [await jobs[0]] : await Promise.all(jobs);
  if (id !== showing) return;
  if (first) Promise.all(jobs).then((all) => id === showing && all.forEach((u, k) => k && (LAYERS[k].style.backgroundImage = u ? `url("${u}")` : "none")));
  fadeFrom(LAYERS[0].style.backgroundImage);
  LAYERS.forEach((l, k) => (l.style.backgroundImage = out[k] ? `url("${out[k]}")` : "none"));
  if (w.video) { if (vid.getAttribute("src") !== w.src) vid.src = w.src; }
  else if (vid.hasAttribute("src")) { vid.removeAttribute("src"); vid.load(); }
  body.classList.toggle("isvid", !!w.video);
  vidTint();
  syncVid();
  const scene = $("#scene");
  if (!scene.classList.contains("lit")) {
    // Wait until it can paint, so the fade starts on the picture, not on black.
    if (w.video) await new Promise((ok) => { vid.readyState >= 2 ? ok() : vid.addEventListener("loadeddata", ok, { once: true }); setTimeout(ok, 3000); });
    else { const img = new Image(); img.src = out[0]; await img.decode().catch(() => {}); }
    if (id === showing) scene.classList.add("lit"); // a newer call lights it otherwise
  }
}
// A new tint or picture fades in: a copy of the old picture sits on top and fades away.
// For a video, the copy is the frame on screen right now, with its tint.
function fadeFrom(old) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let ghost;
  if (body.classList.contains("isvid") && vid.readyState >= 2) {
    ghost = Object.assign(document.createElement("canvas"), { className: "ghost", width: vid.videoWidth, height: vid.videoHeight });
    ghost.getContext("2d").drawImage(vid, 0, 0);
    Object.assign(ghost.style, { width: "100%", height: "100%", objectFit: "cover", filter: vid.style.filter });
  } else if (old && old !== "none") {
    ghost = Object.assign(document.createElement("div"), { className: "ghost" });
    ghost.style.backgroundImage = old;
  } else return;
  LAYERS[0].after(ghost);
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, easing: "ease-in-out", fill: "forwards" });
  setTimeout(() => ghost.remove(), 1300); // a timer, since film mode pauses animations and they never "finish"
}
function setTint(name) {
  tint = name;
  save("tint", name);
  return showWall();
}
// `w` can come ready-made, like a video already checked with stillOf, so its still frame is kept.
async function addWall(file, w = { src: URL.createObjectURL(file), video: file.type.startsWith("video/") }) {
  const id = await idb("readwrite", (s) => s.add(file));
  save("addedWalls", JSON.stringify([...stored("addedWalls", []), id]));
  WALLS.push(Object.assign(w, { id }));
  return showWall(WALLS.length - 1);
}
async function removeWall(i) {
  const w = WALLS[i];
  if (w.file) { const k = borrowed ? "hiddenHere" : "hiddenWalls"; save(k, JSON.stringify([...stored(k, []), w.file])); }
  else {
    trashWalls([w.id]);
    save("addedWalls", JSON.stringify(stored("addedWalls", []).filter((id) => id !== w.id)));
  }
  WALLS.splice(i, 1);
  if (w.src) URL.revokeObjectURL(w.src);
  const next = Math.min(i, WALLS.length - 1);
  wallOn(next);
  return showWall(next);
}
// A removed picture stays in this browser for a day, so Ctrl+Z can bring it back. A later load clears it out.
function trashWalls(ids) {
  if (ids.length) save("trashWalls", JSON.stringify({ ...stored("trashWalls", {}), ...Object.fromEntries(ids.map((id) => [id, Date.now()])) }));
}
function emptyTrash() {
  const bin = stored("trashWalls", {}), used = stored("addedWalls", []);
  Object.entries(bin).forEach(([id, t]) => {
    if (!used.includes(+id)) {
      if (Date.now() - t < 864e5) return;
      idb("readwrite", (s) => s.delete(+id)).catch(() => {});
    }
    delete bin[id];
  });
  save("trashWalls", Object.keys(bin).length ? JSON.stringify(bin) : null);
}
emptyTrash();
function restoreWalls() {
  const back = DEFAULT_WALLS.filter((d) => !WALLS.some((w) => w.file === d.file));
  WALLS.unshift(...back);
  save("hiddenWalls", null);
  save("hiddenHere", null);
  wallOn(wallNow + back.length);
  return showWall(wallNow + back.length); // the picture on screen stays put, the indexes just shifted
}
showWall();

// Motion: which living layers are on.
const MOTIONS = ["drift", "glow", "twinkle", "haze", "dust", "parallax", "film", "grain", "meteors", "fly", "shadow"];
let motion = (localStorage.motion != null ? localStorage.motion.split(" ").filter(Boolean) : CONFIG.motion).filter((m) => MOTIONS.includes(m)); // drops layers that no longer exist, like the old rays
function setMotion(list) {
  const was = motion;
  motion = list;
  if (["glow", "twinkle"].some((m) => list.includes(m) && !was.includes(m))) showWall(); // fetch the layer pictures now they're needed
  [...new Set([...MOTIONS, ...list])].forEach((m) => body.classList.toggle(m, list.includes(m)));
  // Film pauses every animation and steps it by hand, so turning it off has to let them run again.
  if (!list.includes("film")) document.getAnimations().forEach((a) => { if (a._s != null) { a._s = null; a.currentTime >= a.effect?.getComputedTiming().endTime ? a.finish() : a.play(); } }); // play() would rerun a finished one
  if (!list.includes("parallax")) ["#par", "#haze", "#dust", "#fly"].forEach((id) => ($(id).style.transform = ""));
  requestAnimationFrame(() => dots()); // a frame later: on first run the embers aren't set up yet
}
setMotion(motion);
// Strength of each layer, 0–100, and "all" turns every one down at once. Each becomes a --lv-<layer> number from 0 to 1.
const levels = stored("levels", {});
const pct = (v) => (v == null ? 100 : Math.min(100, Math.max(0, +v || 0))); // a hand-edited level can't go past 0–100
const lv = (m) => (pct(levels[m]) * pct(levels.all)) / 1e4;
function setLevels() { MOTIONS.forEach((m) => body.style.setProperty("--lv-" + m, lv(m))); }
setLevels();

// Embers: where each starts (share of the screen), size, brightness, seconds per rise, sway (share of the width), head start.
const dust = Array.from({ length: 60 }, (_, i, r = Math.random) => {
  const big = r() < .15;
  return { l: r(), t: .35 + r() * .75, s: big ? 2.5 + r() * 1.5 : 1 + r() * 1.6, o: big ? .9 : .35 + r() * .4, d: 9 + r() * 14, x: (r() - .5) * .16, w: r() * 23 };
});
$("#dust").append(...dust.map((p) => Object.assign(document.createElement("i"), { style: `left:${p.l * 100}%;top:${p.t * 100}%;--s:${p.s}px;--o:${p.o};--d:${p.d}s;--x:${p.x * 100}vw;animation-delay:${-p.w}s` })));

// Meteors: start spots and long, uneven cycles so they never feel regular.
document.querySelectorAll("#sky i").forEach((m, k, _, r = Math.random) =>
  (m.style.cssText = `left:${55 + r() * 45}%;top:${3 + r() * 30}%;--d:${13 + k * 5 + r() * 6}s;--w:${-r() * 20}s`));
// Fireflies: low in the frame, each with its own wander and pulse.
const fly = Array.from({ length: 16 }, (_, i, r = Math.random) => ({ l: r() * .95, t: .45 + r() * .5, dx: (r() - .5) * .18, dy: (r() - .5) * .14,
  tx: 7 + r() * 8, ty: 5 + r() * 7, w: r() * 15, p: 2.5 + r() * 4, wy: r() * 10, wp: r() * 6 }));
$("#fly").append(...fly.map((f) => Object.assign(document.createElement("i"), { style: `left:${f.l * 100}%;top:${f.t * 100}%;--dx:${f.dx * 100}vw;--dy:${f.dy * 100}vh;--tx:${f.tx}s;--ty:${f.ty}s;animation-delay:${-f.w}s`,
  innerHTML: `<b style="--p:${f.p}s;animation-delay:${-f.wy}s,${-f.wp}s"></b>` })));

// Film steps every CSS animation by hand, and 76 dots were most of that work (about 10% of a CPU core). So with film on,
// the dots hide and a canvas per layer draws them from one clock instead. Without film the CSS dots are cheaper: the
// graphics card runs them. The sums below copy the rise, wx, wy and pulse keyframes, so both look the same.
const PAD = 100; // the canvas reaches past the screen edges, so parallax never shows its edge
const still = matchMedia("(prefers-reduced-motion: reduce)");
const ease = (p) => { // CSS ease-in-out, cubic-bezier(.42, 0, .58, 1)
  let t = p;
  for (let k = 0; k < 6; k++) t -= (1.26 * t * (1 - t) ** 2 + 1.74 * t * t * (1 - t) + t ** 3 - p) / (1.26 * (1 - t) ** 2 + .96 * t * (1 - t) + 1.26 * t * t);
  return t * t * (3 - 2 * t);
};
const alt = (v) => (Math.floor(v) % 2 ? 1 - (v % 1) : v % 1); // an "alternate" animation: there and back
const pulse = (k) => (k < .45 ? .1 + .9 * ease(k / .45) : k < .6 ? 1 - .2 * ease((k - .45) / .15) : .8 - .7 * ease((k - .6) / .4));
// A dot and its glow (like a box-shadow), drawn once at screen sharpness and then stamped each frame.
function sprite(rad, fill, glow, blur, spread = 0) {
  const half = rad + spread + blur * 3, k = devicePixelRatio || 1, n = Math.ceil(half * 2 * k);
  const c = Object.assign(document.createElement("canvas"), { width: n, height: n }), g = c.getContext("2d");
  const dot = (r, color) => { g.beginPath(); g.arc(n / 2, n / 2, r * n / half / 2, 0, 7); g.fillStyle = color; g.fill(); };
  g.filter = `blur(${blur * n / half / 2}px)`; dot(rad + spread, glow);
  g.filter = "none"; dot(rad, fill);
  c.half = half;
  return c;
}
const layers = ["#dust", "#fly"].map((id) => $(id).appendChild(Object.assign(document.createElement("canvas"), { style: `position:absolute;left:-${PAD}px;top:-${PAD}px` })).getContext("2d"));
let flyDot, drawn = -1, looping = false;
// The dot canvases only take memory while film is on with dust or fireflies; otherwise they're 0 by 0.
const need = () => !still.matches && body.classList.contains("film") && ["dust", "fly"].some((m) => body.classList.contains(m));
function size() {
  const k = need() ? devicePixelRatio || 1 : 0;
  layers.forEach((g) => {
    Object.assign(g.canvas, { width: (innerWidth + 2 * PAD) * k, height: (innerHeight + 2 * PAD) * k });
    Object.assign(g.canvas.style, { width: innerWidth + 2 * PAD + "px", height: innerHeight + 2 * PAD + "px" });
    g.setTransform(k, 0, 0, k, PAD * k, PAD * k);
  });
  if (!k) return;
  dust.forEach((p) => (p.img = sprite(p.s / 2, "#f6cfae", "#e8825f88", 3)));
  flyDot = sprite(2, "#ffe6b8", "#ffb46a77", 4, 3);
  drawn = -1;
}
function drawDots(t) {
  const W = innerWidth, H = innerHeight, [gd, gf] = layers, stamp = (g, img, x, y) => g.drawImage(img, x - img.half, y - img.half, img.half * 2, img.half * 2);
  layers.forEach((g) => g.clearRect(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD));
  if (body.classList.contains("dust")) for (const p of dust) {
    const k = ((t + p.w) / p.d) % 1;
    if (!(gd.globalAlpha = p.o * Math.min(1, k / .15, (1 - k) / .15))) continue;
    stamp(gd, p.img, p.l * W + p.s / 2 + p.x * W * (k < .5 ? 2 * k : 1 - 2.8 * (k - .5)), p.t * H + p.s / 2 - .48 * H * k);
  }
  if (body.classList.contains("fly")) for (const f of fly) {
    gf.globalAlpha = pulse(((t + f.wp) / f.p) % 1);
    stamp(gf, flyDot, f.l * W + 2 + f.dx * W * ease(alt((t + f.w) / f.tx)), f.t * H + 2 + f.dy * H * ease(alt((t + f.wy) / f.ty)));
  }
}
function frame() {
  // Only with film on, and not with reduced motion (then the CSS dots sit still, like everything else).
  if (!need()) { looping = false; return size(); }
  requestAnimationFrame(frame);
  let now = performance.now();
  now -= now % (1000 / 30); // the clock moves in 1/30 s steps, like film
  if (now !== drawn) drawDots((drawn = now) / 1000);
}
function dots() { if (!looping && need()) { looping = true; size(); requestAnimationFrame(frame); } }
dots();
addEventListener("resize", () => { size(); dots(); });
still.onchange = dots;
// Grain: random noise drawn once on a small canvas, then tiled.
const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 }), g = c.getContext("2d"), px = g.createImageData(256, 256);
for (let i = 0; i < px.data.length; i += 4) px.data[i] = px.data[i + 1] = px.data[i + 2] = Math.random() * 255, px.data[i + 3] = 255;
g.putImageData(px, 0, 0);
body.style.setProperty("--grain", `url(${c.toDataURL()})`);

// Depth: the nearer the layer, the further it moves with the mouse.
let raf = 0, mx = 0, my = 0;
addEventListener("pointermove", (e) => {
  if (!body.classList.contains("parallax")) return;
  mx = e.clientX; my = e.clientY; // the latest spot, so the frame never draws where the mouse was
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const x = mx / innerWidth - .5, y = my / innerHeight - .5;
    const n = lv("parallax");
    [["#par", 28], ["#haze", 55], ["#dust", 90], ["#fly", 75]].forEach(([id, k]) =>
      ($(id).style.transform = `translate3d(${-x * k * n}px,${-y * k * n * .6}px,0)`));
  });
});

// Film: hold every animation to 30 frames a second, like a camera would.
// Animations are paused and stepped by one clock, so easing and timing stay the same.
setInterval(() => {
  if (!body.classList.contains("film") || document.hidden) return; // nothing to step in a tab you can't see
  const now = performance.now();
  document.getAnimations().forEach((a) => {
    if (a instanceof CSSTransition) return; // UI moves (settings zoom, fades) stay smooth; stepping a zoom makes Chrome redraw in boxes
    if (a._s == null) { a._s = now - (a.currentTime || 0); a.pause(); }
    a.currentTime = now - a._s;
  });
}, 1000 / 30);

// --- Clock ---
// The clock's language: the one picked in settings, else the browser's. A tag this browser can't use falls back too.
const clockLang = () => { try { return Intl.DateTimeFormat.supportedLocalesOf(localStorage.locale || [])[0]; } catch { return undefined; } };
const tick = () => {
  const d = new Date(), lang = clockLang();
  $("#clock").lang = lang || "";
  // Hours: the language's own habit unless 12 or 24 is picked. Any am/pm, and the gap before it, sits small beside the numbers.
  const t = { 24: { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }, 12: { hour: "numeric", minute: "2-digit", hour12: true } }[localStorage.hours] || { timeStyle: "short" };
  $("#clock b").replaceChildren(...new Intl.DateTimeFormat(lang, t).formatToParts(d)
    .map((p) => (p.type === "dayPeriod" || !p.value.trim() ? Object.assign(document.createElement("span"), { className: "ap", textContent: p.value }) : p.value)));
  const date = $("#clock small"), short = localStorage.dateStyle === "short";
  date.hidden = localStorage.dateStyle === "off";
  date.textContent = d.toLocaleDateString(lang, { month: short ? "short" : "long", day: "numeric", weekday: short ? "short" : "long" });
  moreFont($("#clock").textContent);
  // After dark (9pm to 6am) the picture dims and warms up, unless it's switched off in settings.
  const h = d.getHours();
  if (!body.classList.contains("peek")) body.classList.toggle("night", localStorage.night !== "off" && (h >= 21 || h < 6));
  clearTimeout(tick.t);
  tick.t = setTimeout(tick, 60050 - (d % 60000));
};
// Each tick lands just after the minute turns, and a tab you come back to catches up at once.
tick();
document.addEventListener("visibilitychange", () => !document.hidden && tick());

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
const LOADS = { gentle: "Gentle", haze: "Soft focus", dream: "Dream", dawn: "Dawn", breath: "Breath", iris: "Moonrise", develop: "Develop", stars: "Starlight", none: "None" };
function setLoad(name, replay) {
  if (!LOADS[name]) name = "gentle";
  body.dataset.load = name;
  if (!replay) return;
  save("load", name);
  const scene = $("#scene");
  scene.style.removeProperty("--in"); // held at "none" after an undo
  scene.classList.remove("lit");
  scene.offsetWidth; // apply the black start before it plays again
  scene.classList.add("lit");
}
setLoad(localStorage.load || CONFIG.load);

// --- Bookmarks ---
// Icons picked in the menu are saved per bookmark URL; then the config's icon; then the site's own favicon.
// Only a picture saved in the page (data:image/), an https link or Chrome's own copy of a site's icon can be one,
// so a restore file or sync can't point an icon at anything else.
const SAVED_ICONS = globalThis.chrome?.runtime?.id ? chrome.runtime.getURL("/_favicon/") : "";
const iconOk = (u) => typeof u === "string" && (/^(data:image\/|https:\/\/)/i.test(u) || (!!SAVED_ICONS && u.startsWith(SAVED_ICONS)));
const ICONS = Object.fromEntries(Object.entries(stored("icons", {})).filter(([, u]) => iconOk(u)));
// In the extension the icon comes from Chrome's own favicon store, so no request leaves the PC.
// (A site never visited shows Chrome's globe until you visit it once.) The local preview asks Google instead.
const autoIcon = (url) => SAVED_ICONS
  ? `${SAVED_ICONS}?pageUrl=${encodeURIComponent(url)}&size=64`
  : `https://www.google.com/s2/favicons?sz=64&domain=${new URL(url).hostname}`;
const pic = (b) => ICONS[b.url] || b.icon || autoIcon(b.url);
// The list edited in the menu is saved in this browser and replaces the one in config.js.
const webUrl = (u) => { try { return /^https?:$/.test(new URL(u).protocol); } catch { return false; } };
CONFIG.bookmarks = stored("bookmarks", CONFIG.bookmarks).filter((b) => b && typeof b.name === "string" && webUrl(b.url)).map((b) => ({ ...b, icon: iconOk(b.icon) ? b.icon : undefined })); // copies, so edits never touch DEFAULTS
// Colour shows the site's real favicon; mono keeps the black-and-white icons and greys out the rest.
const inColour = (b) => (b.colour || localStorage.bmColour || CONFIG.bmColour) === "colour";
const look = (b) => inColour(b) ? ICONS[b.url] || (GLOBES.has(b.url) && b.icon) || autoIcon(b.url) : pic(b);
// Chrome shows a plain globe for a site this browser hasn't visited yet. A bookmark with its own logo shows that instead.
const GLOBES = new Set();
const pixels = (src) => new Promise((ok) => {
  const i = new Image();
  i.onload = () => { const c = new OffscreenCanvas(16, 16).getContext("2d"); c.drawImage(i, 0, 0, 16, 16); ok(String(c.getImageData(0, 0, 16, 16).data)); };
  i.onerror = () => ok("");
  i.src = src;
});
async function findGlobes() {
  if (!globalThis.chrome?.runtime?.id) return; // the preview uses Google's favicons, which never need this
  const globe = await pixels(autoIcon("https://genkan.invalid/"));
  await Promise.all(shown.filter((b) => b.icon && !ICONS[b.url] && inColour(b) && !GLOBES.has(b.url)).map(async (b) => {
    if ((await pixels(autoIcon(b.url))) !== globe) return;
    GLOBES.add(b.url);
    const i = shown.indexOf(b);
    if (i >= 0) tiles[i].querySelector("img").src = b.icon;
  }));
}
// Names: "auto" lets the layout choose (hover in corner and horizon, shown in wake and rail).
function bmLook() {
  const n = localStorage.bmNames || "auto", l = body.dataset.layout;
  body.dataset.names = n;
  body.dataset.bmsize = localStorage.bmSize || "m";
  body.classList.toggle("icons", n === "hover" || (n === "auto" && (l === "corner" || l === "horizon")));
}
let tiles, shown; // shown = the bookmarks on the page (not hidden), in the same order as tiles
function drawTiles() {
  shown = CONFIG.bookmarks.filter((b) => !b.hidden);
  tiles = shown.map((b, i) => {
    const a = document.createElement("a");
    a.href = b.url;
    a.style.setProperty("--i", i);
    a.classList.toggle("mono", !inColour(b));
    a.innerHTML = `<img alt=""><span></span>`;
    a.querySelector("img").src = look(b);
    a.querySelector("span").textContent = b.name;
    return a;
  });
  // No sites yet: a quiet line says where to add them, so the row isn't just blank.
  const none = Object.assign(document.createElement("p"), { className: "none", innerHTML: "No sites here yet. Press <kbd>,</kbd> to add a few." });
  $("#bookmarks").replaceChildren(...(tiles.length ? tiles : [none]));
  $("#bookmarks").classList.toggle("again", !!drawTiles.ran); // only the first draw plays the entrance
  drawTiles.ran = true;
  moreFont($("#bookmarks").textContent);
  findGlobes();
}
drawTiles();

// --- Search ---
// One box for the web and your bookmarks: bookmarks that match come first in the list.
let items = [], active = -1, asking, web = [];
q.placeholder = CONFIG.searchPlaceholder;

// A link: http(s)://…, localhost, a .local name or an IP address, or a name with a real ending like .com (so "3.5" is a search).
// A bare file name like node.js or setup.exe is a search too, and so is an email address.
const LOCAL = /^(localhost|[^\s./?#@:]+\.local|\d{1,3}(\.\d{1,3}){3})(:\d+)?([/?#]\S*)?$/i;
const isUrl = (s) => /^https?:\/\/\S+$/i.test(s) || LOCAL.test(s)
  || (/^[^\s./?#@:]+(\.[^\s./?#@:]+)*\.[a-z]{2,}(:\d+)?([/?#]\S*)?$/i.test(s) && !/^[^/?#]+\.(js|jsx|ts|tsx|py|md|json|txt|exe|css|cpp|csv|log|html?|php|rb|java|xml|ya?ml|toml|pdf|png|jpe?g|gif|svg|mp3|mp4|ini|bat|dll|docx|xlsx)$/i.test(s));
const toHref = (s) => (/^https?:\/\//i.test(s) ? s : (LOCAL.test(s) ? "http://" : "https://") + s); // local servers rarely have https
const go = (url) => { if (/^https?:\/\//i.test(url)) location.href = url; }; // only web links: a saved file could hold a javascript: one

function submit(text) {
  text = text.trim();
  if (!text) return;
  if (isUrl(text)) return go(toHref(text));
  // The words go where %s is (how Chrome writes these links), else on the end.
  const url = CONFIG.searchUrl, words = encodeURIComponent(text);
  go(url.includes("%s") ? url.replaceAll("%s", () => words) : url + words);
}

// Bookmarks where a word in the name, or the address, starts with what's typed. From three letters on, anywhere in the name.
const matches = (t) => {
  t = t.toLowerCase();
  return shown.filter((b) => { const n = b.name.toLowerCase(); return ` ${n}`.includes(` ${t}`) || hostOf(b.url).startsWith(t) || (t.length > 2 && n.includes(t)); });
};

function show(list) {
  items = list.slice(0, 8);
  active = -1;
  suggest.replaceChildren(...items.map((it, i) => {
    const li = Object.assign(document.createElement("li"), { id: "sg" + i });
    if (it.bm) li.append(Object.assign(document.createElement("img"), { alt: "", src: look(it.bm), className: inColour(it.bm) ? "" : "mono" }));
    li.append(it.label);
    li.setAttribute("role", "option");
    li.onmousedown = (e) => { e.preventDefault(); if (!e.button) pickItem(it); }; // left click only
    return li;
  }));
  listOpen(items.length && document.activeElement === q); // a late answer doesn't pop up under a box you've left
  q.removeAttribute("aria-activedescendant");
}
const pickItem = (it) => (it.bm ? go(it.bm.url) : submit(it.label));
const listOpen = (on) => { suggest.hidden = !on; q.setAttribute("aria-expanded", !!on); };

// Suggestions come from Google, so with another search engine they stay off until you turn them on.
const suggestOn = () => (localStorage.suggest || (/^https:\/\/www\.google\./.test(CONFIG.searchUrl) ? "on" : "off")) === "on";

function update() {
  const t = q.value.trim(), ask = t && !isUrl(t) && suggestOn();
  clear.hidden = !q.value;
  // One request once you pause typing, and a newer one cancels the last.
  clearTimeout(update.wait);
  asking?.abort();
  if (!ask) web = [];
  const mine = t ? matches(t).slice(0, 3).map((b) => ({ label: b.name, bm: b })) : [];
  show([...mine, ...web]); // the last suggestions stay up until the new ones land, so the list doesn't flicker
  if (!ask) return;
  update.wait = setTimeout(async () => {
    asking = new AbortController();
    try {
      const r = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(t)}`, { signal: asking.signal });
      const [, list] = await r.json();
      if (q.value.trim() !== t) return;
      web = list.map((label) => ({ label }));
      if (active < 0) show([...mine, ...web]); // don't pull the list out from under a pick
    } catch { /* offline, blocked or cancelled: no suggestions */ }
  }, 150);
}

function move(d) {
  const n = items.length + 1; // the extra stop is what you typed
  if (n === 1) return;
  active = (active + 1 + d + n) % n - 1; // -1 = back to what you typed
  [...suggest.children].forEach((li, i) => { li.classList.toggle("on", i === active); li.setAttribute("aria-selected", i === active); });
  active < 0 ? q.removeAttribute("aria-activedescendant") : q.setAttribute("aria-activedescendant", "sg" + active);
}

q.addEventListener("input", update);
q.addEventListener("blur", () => listOpen(false));
q.addEventListener("focus", () => listOpen(items.length));
q.addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229) return; // still picking kanji in the IME: Enter confirms the word, it doesn't search
  if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
  else if (e.key === "Enter") items[active] ? pickItem(items[active]) : submit(q.value);
  else if (e.key === "Escape") { q.value = ""; update(); q.blur(); }
});
clear.onclick = () => startSearch("");
function startSearch(text) { q.value = text; q.focus(); update(); }

// Horizon's clock sits above the bottom bar, so it moves up when lots of bookmarks wrap onto a second row.
new ResizeObserver(([e]) => body.style.setProperty("--more-h", e.target.offsetHeight + "px")).observe(document.getElementById("more"));

// --- Hotkeys (only when not typing, and not while the settings menu is open) ---
// Any key that isn't a shortcut starts a search, and it lands in the box.
// 1-9, Shift L and Shift F wait a moment first, in case they start a word: "2026 holidays", "London" and "LLM" are searches.
// Shift L twice in that moment moves on two. Any other key, or clicking into a box, calls it off.
let held;
function hold(keys, run, flick) {
  const now = () => { held = null; if (!body.classList.contains("menu")) for (const _ of keys) run(); };
  // The second, short wait lets keys typed while the page was busy get in first.
  held = { keys, run, flick, t: setTimeout(() => (held.t = setTimeout(now, 30)), 320) };
}
function drop() { const h = held; clearTimeout(h?.t); held = null; return h; }
document.addEventListener("focusin", drop);
document.addEventListener("keydown", (e) => {
  if (e.repeat || /^(Shift|CapsLock)$/.test(e.key)) return;
  const h = drop();
  if (e.key.length > 1 || body.classList.contains("menu") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.id === "gear" ? e.key === " " : e.target.closest?.("input,textarea,select,button,[contenteditable]")) return;
  const k = e.key.toLowerCase(); // so Caps Lock doesn't change what a key does
  if (h) {
    if (h.flick && h.keys[0] === e.key) return hold(h.keys + e.key, h.run, true);
    e.preventDefault();
    return startSearch(h.keys + e.key);
  }
  if (e.key === " ") { e.preventDefault(); startSearch(""); }
  else if (/^[1-9]$/.test(e.key) && shown[e.key - 1]) { const { url } = shown[e.key - 1]; hold(e.key, () => go(url)); }
  else if (k === "l" && e.shiftKey) hold(e.key, () => { const l = LAYOUTS[(LAYOUTS.indexOf(body.dataset.layout) + 1) % LAYOUTS.length]; save("layout", l); setLayout(l); }, true);
  else if (k === "f" && e.shiftKey && FONTS.length) hold(e.key, () => setFont(FONTS[(FONTS.findIndex((f) => f.name === setFont.now) + 1) % FONTS.length].name), true);
  else if (e.key !== ",") startSearch(""); // the letter itself lands next
});

// Night and other states are set during start-up; they snap in rather than fading on every new tab.
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("boot")));
