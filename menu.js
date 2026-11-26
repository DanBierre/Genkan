// Settings menu: press , to open or close. The page steps back into a frame so you see each change live.
// Every pick is saved in this browser (localStorage) and wins over config.js. Only Look is built so far.
// Uses what app.js sets up: TINTS, WALLS, FONTS, LAYOUTS, MOTIONS and the set… functions.
const menu = $("#menu"), stage = $("#stage"), pick = $("#pickwall");
const PRESETS = {
  Still: { on: [], desc: "Just the picture. Nothing moves." },
  Calm: { on: ["drift", "glow", "grain"], desc: "A slow zoom, soft light and a bit of grain." },
  Alive: { on: ["drift", "glow", "twinkle", "haze", "dust", "parallax", "grain"], desc: "The picture breathes. Fog, embers and stars." },
  Everything: { on: MOTIONS, desc: "All twelve layers on. Uses a bit more power." },
};
const SAYS = { drift: "Slow zoom", glow: "Lights breathe", twinkle: "Stars", haze: "Fog drifts", dust: "Embers rise", parallax: "Follows the mouse",
  film: "30 frames a second", grain: "Film grain", meteors: "A rare streak", fly: "Fireflies", rays: "Light beams", shadow: "Cloud shadows" };
const M = { tab: "Look", fine: false, msg: "", bad: false, fontMsg: "", fontBad: false };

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
  if (M.tab !== "Look") return `${top}<div class="side"><p class="empty">Nothing here yet. ${M.tab} comes after Look.</p></div>`;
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
      <p class="desc soft">${p === "Custom" ? `Your own mix: ${motion.length} of 12 on.` : PRESETS[p].desc}</p>
      <div class="seg" style="margin-top:.5rem"><button data-fine="1" aria-expanded="${M.fine}">${M.fine ? "Hide fine-tune" : "Fine-tune"}</button></div>
      ${M.fine ? `<div class="fine">${MOTIONS.map((m) => `<button class="sw" role="switch" aria-checked="${motion.includes(m)}" data-m="${m}" title="${SAYS[m]}"><span class="track"></span>${cap(m)}</button>`).join("")}</div>` : ""}</section>
    <section><h3>Font</h3><div class="fonts">${FONTS.map((f, i) => `<button data-font="${i}"${on(f.name === localStorage.font)}><span lang="ja" style="font-family:'${esc(f.name)}';font-weight:${esc(f.weight)}">${esc(CONFIG.message)}</span><small>${esc(f.name)}</small></button>`).join("")}</div>
      <form class="addfont"><input name="f" placeholder="Add your own: a Google Font name" aria-label="Add a font" autocomplete="off" spellcheck="false"><button>Add</button></form>
      <p class="msgline${M.fontBad ? " bad" : ""}" aria-live="polite">${esc(M.fontMsg)}</p></section>
    <section class="reset"><button data-reset="1">Reset to config.js</button>Pictures and fonts you added stay.</section>
  </div>`;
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
    render(`[data-tab="${M.tab}"]`);
  }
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
    ["font", "layout", "tint", "motion", "change"].forEach((k) => localStorage.removeItem(k));
    return location.reload();
  }
  if (d.tab) M.tab = d.tab;
  else if (d.change) { localStorage.change = d.change; say(d.change === "tab" ? "A new one every time you open a tab." : `A new one each ${d.change}.`); }
  else if (d.wall) { localStorage.wallIndex = +d.wall + 1; showWall(+d.wall); }
  else if (d.tint) { setTint(d.tint).then(paintStrip); }
  else if (d.layout) { localStorage.layout = d.layout; setLayout(d.layout); }
  else if (d.preset && d.preset !== "Custom") saveMotion(PRESETS[d.preset].on);
  else if (d.fine) M.fine = !M.fine;
  else if (d.m) saveMotion(motion.includes(d.m) ? motion.filter((m) => m !== d.m) : [...motion, d.m]);
  else if (d.font) setFont(FONTS[d.font].name);
  render(`[data-${key}="${d[key]}"]`);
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
    localStorage.fonts = JSON.stringify([...JSON.parse(localStorage.fonts || "[]"), text]);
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
