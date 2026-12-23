// Settings menu: press , to open or close. The page steps back into a frame so you see each change live.
// Every pick is saved in this browser (localStorage) and wins over config.js.
// Uses what app.js sets up: TINTS, WALLS, FONTS, LAYOUTS, MOTIONS, LOADS and the set… functions.
const menu = $("#menu"), stage = $("#stage"), pick = $("#pickwall");
const TABS = {
  Background: "The picture behind everything. Give it a colour, and pick how it comes and goes.",
  Motion: "What moves on the page. Pick a preset, or switch each layer on and off.",
  Layout: "Where things sit on the page, and how the clock reads.",
  Text: "What the words say and what font they use.",
  Search: "Which search engine to use, and what helps as you type.",
  Bookmarks: "Add, rename, move or remove bookmarks, and give each one its own icon.",
  More: "Keys you can press when you're not typing, and a copy of your settings.",
};
const PRESETS = {
  Still: { on: [], desc: "Just the picture. Nothing moves." },
  Calm: { on: ["drift", "haze", "parallax", "meteors", "fly"], desc: "A slow zoom, a bit of fog, the odd meteor and a few fireflies." },
  Alive: { on: ["drift", "glow", "twinkle", "haze", "dust", "parallax", "grain"], desc: "The picture breathes. Fog, embers and stars." },
  Everything: { on: MOTIONS, desc: "All eleven layers on. Uses a bit more power." },
};
const NAMES = { fly: "Fireflies", shadow: "Shadows" }; // the rest are their key with a capital
const SAYS = { drift: "Slow zoom", glow: "Lights breathe", twinkle: "Stars", haze: "Fog drifts", dust: "Embers rise", parallax: "Follows the mouse",
  film: "30 frames a second", grain: "Film grain", meteors: "A rare streak", fly: "Wander about", shadow: "Clouds pass" };
const LAYOUT_SAYS = { wake: "In the middle. The words fade when you stop.", corner: "Bottom left, with a big clock. The words fade when you stop.",
  rail: "Running down the left side.", horizon: "Along the bottom, with the clock on the right." };
// These two are in the welcome as well, so they read the same in both.
const CHANGES = [["tab", "Every tab"], ["hour", "Every hour"], ["day", "Every day"], ["keep", "Keep this one"]];
const NIGHTS = [["on", "Dim and warm"], ["off", "Leave it"]];
const ENGINES = { Google: "https://www.google.com/search?q=", DuckDuckGo: "https://duckduckgo.com/?q=", Bing: "https://www.bing.com/search?q=",
  Brave: "https://search.brave.com/search?q=", Kagi: "https://kagi.com/search?q=", Startpage: "https://www.startpage.com/do/search?q=" };
const KEY_GROUPS = [
  ["Get around", [[",", "Open or close settings"], ["Space", "Jump to search"], ["Any letter", "Start a search with it"], ["1–9", "Open that bookmark"]]],
  ["Change the look", [["Shift L", "Next layout"], ["Shift F", "Next font"], ["Ctrl Z", "Undo a change, in settings"]]],
  ["In the search box", [["↑ ↓", "Pick a bookmark or suggestion"], ["Enter", "Go"], ["Esc", "Clear the search"]]],
];
const M = { tab: "Background", msg: "", bad: false, fontMsg: "", fontBad: false, bm: -1, iq: "", found: [], iconMsg: "", iconBad: false, bmMsg: "", bmBad: false, fileMsg: "", fileBad: false, sure: null, favMsg: "", favBad: false };

// Small line icons. ic() wraps the paths in an <svg>.
const ic = (paths, box = "0 0 16 16") => `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths || ""}</svg>`;
const dot = (x, y, r = 1.2, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none" opacity="${o}"/>`;
const TAB_ICONS = {
  Background: `<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2.5 11.5l3.5-3.5 3 3 2-2 2.5 2.5"/>${dot(10.5, 6, 1)}`,
  Motion: `<path d="M1.5 8c2-4.5 4.5-4.5 6.5 0s4.5 4.5 6.5 0"/>`,
  Layout: `<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M4.5 10.5h4" stroke-width="1.8"/><path d="M4.5 6h2.5" opacity=".55"/>`,
  Text: `<path d="M3 4h10M8 4v9M6 13h4"/>`,
  Search: `<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5l3.5 3.5"/>`,
  Bookmarks: `<path d="M4.5 2.5h7v11L8 10.8l-3.5 2.7z"/>`,
  More: `<rect x="1.5" y="4" width="13" height="8.5" rx="1.5"/><path d="M4.5 7h.01M7 7h.01M9.5 7h.01M12 7h.01M5.5 10h5"/>`,
};
const LAYER_ICONS = {
  drift: `<rect x="5" y="5" width="6" height="6" rx="1"/><path d="M2 2l2.3 2.3M14 2l-2.3 2.3M2 14l2.3-2.3M14 14l-2.3-2.3" opacity=".6"/>`,
  glow: `<circle cx="8" cy="8" r="3" fill="currentColor" stroke="none" style="filter:blur(1.1px)"/><circle cx="8" cy="8" r="5.8" opacity=".3"/>`,
  twinkle: `<path d="M8 2.5c.4 3 1.5 4.1 4.5 4.5-3 .4-4.1 1.5-4.5 4.5-.4-3-1.5-4.1-4.5-4.5 3-.4 4.1-1.5 4.5-4.5z"/>`,
  haze: `<path d="M2 5.5h9M4.5 8.5h9.5M2 11.5h8" opacity=".85"/>`,
  dust: `${dot(5, 12.5)}${dot(8.5, 9.5, 1)}${dot(11.5, 11.5, .9)}${dot(6.5, 5.5, .9, .7)}${dot(10.5, 3.5, .8, .5)}`,
  parallax: `<rect x="2.5" y="5" width="8" height="7" rx="1" opacity=".45"/><rect x="5.5" y="3" width="8" height="7" rx="1"/>`,
  film: `<rect x="3" y="2" width="10" height="12" rx="1"/><path d="M3 5.5h10M3 10.5h10"/>`,
  grain: [[4, 4], [8, 5], [12, 4], [5.5, 8], [10, 8.5], [4, 12], [8, 11.5], [12, 12]].map(([x, y]) => dot(x, y, .8)).join(""),
  meteors: `<path d="M3 3l7.5 7.5" opacity=".5"/>${dot(11.5, 11.5, 1.4)}`,
  fly: `${dot(5, 10.5)}${dot(11, 5.5)}<circle cx="5" cy="10.5" r="3" opacity=".3"/><circle cx="11" cy="5.5" r="3" opacity=".3"/>`,
  shadow: `<path d="M4.5 11.5h7a2.5 2.5 0 0 0 .3-5 3.5 3.5 0 0 0-6.8-.6 2.6 2.6 0 0 0-.5 5.6z"/>`,
};
// Where the words sit, drawn in a 32x20 frame. The thick bar is the clock.
const LAYOUT_ICONS = {
  wake: `<path d="M11 9h10M13 12h6" stroke-dasharray="1.5 1.5"/><path d="M22 14l2.5 3 .6-1.6 1.6-.6z" fill="currentColor" stroke="none"/>`,
  corner: `<path d="M4 12.5h9" stroke-width="2.6"/><path d="M4 16h6"/>`,
  rail: `<path d="M4 4.5h7" stroke-width="2.2"/><path d="M4 8h5M4 10.5h6M4 13h4.5M4 15.5h5"/>`,
  horizon: `<path d="M4 16h24"/><path d="M22 12h6" stroke-width="2.2"/>`,
};
// A tiny picture of each opening. Hover one and it plays that opening in miniature.
const LOAD_ICONS = {
  gentle: `<rect x="4.5" y="5" width="7" height="6" rx="1"/><path d="M2 5V3h2.5M14 5V3h-2.5M2 11v2h2.5M14 11v2h-2.5" opacity=".55"/>`,
  haze: `<circle cx="8" cy="8" r="3.2" fill="currentColor" stroke="none" style="filter:blur(.9px)"/><circle cx="8" cy="8" r="6" opacity=".35"/>`,
  dream: `<circle cx="6.2" cy="8.5" r="3" fill="currentColor" stroke="none" opacity=".55" style="filter:blur(1px)"/><circle cx="10" cy="7" r="3" fill="currentColor" stroke="none" opacity=".8" style="filter:blur(1px)"/>`,
  dawn: `<path d="M1.5 11.5h13M4.5 11.5a3.5 3.5 0 0 1 7 0"/><path d="M8 3.5v2M3.6 5.6l1.3 1.3M12.4 5.6l-1.3 1.3" opacity=".55"/>`,
  breath: `<circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="4.5" opacity=".5"/><circle cx="8" cy="8" r="6.8" opacity=".22"/>`,
  none: `<rect x="3" y="3" width="10" height="10" rx="1" fill="currentColor" stroke="none" opacity=".6"/>`,
  iris: `<circle cx="8" cy="7" r="3" fill="currentColor" stroke="none"/><path d="M1.5 13h13" opacity=".55"/>`,
  develop: `<rect x="3" y="2" width="10" height="12" rx="1"/><rect x="5" y="4" width="6" height="6" fill="currentColor" stroke="none" opacity=".4"/>`,
  stars: `<path d="M1.5 13.5l4-4 3 2.5 3-3.5 3 5z" fill="currentColor" stroke="none" opacity=".6"/><circle cx="4" cy="4" r=".8" fill="currentColor" stroke="none"/><circle cx="9" cy="2.8" r=".8" fill="currentColor" stroke="none"/><circle cx="12.5" cy="5.5" r=".8" fill="currentColor" stroke="none"/>`,
};

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const layerName = (m) => NAMES[m] || cap(m);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const on = (b) => (b ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"');
const sameMotion = (on) => on.length === motion.length && on.every((m) => motion.includes(m));
// Calm had no fog before 1.0.7, and it's still Calm for whoever kept it that way.
const preset = () => Object.keys(PRESETS).find((p) => sameMotion(PRESETS[p].on)) || (sameMotion(PRESETS.Calm.on.filter((m) => m !== "haze")) ? "Calm" : "Custom");
const tileRow = (n, html, cls = "") => `<div class="tiles${cls}" style="--n:${n}">${html}</div>`;
// The first word of the message, so each font shows the user's own words in their own script.
const sample = () => [...(CONFIG.message.trim().split(/\s+/)[0] || "Aa")].slice(0, 6).join("");

const host = (url) => new URL(url).hostname;
// Icon packs on Iconify for the search. "" searches them all.
const PACKS = [["all", "All", ""], ["brands", "Brands", "simple-icons"], ["remix", "Remix", "ri"], ["fa", "Font Awesome", "fa6-brands,fa6-solid,fa6-regular"], ["tabler", "Tabler", "tabler"]];
const toSvg = (d, i) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${i.left || 0} ${i.top || 0} ${i.width || d.width || 16} ${i.height || d.height || 16}" color="#efece4">${i.body}</svg>`)}`;
// New bookmarks get the site's black-and-white logo when Simple Icons has one; otherwise the favicon stays.
async function brandIcons(list) {
  const want = list.filter((b) => !b.icon && !ICONS[b.url] && brandSlugs(b.url).length);
  if (!want.length) return;
  try {
    const slugs = [...new Set(want.flatMap((b) => brandSlugs(b.url)))].join(",");
    const d = await (await fetch(`https://api.iconify.design/simple-icons.json?icons=${slugs}`, { signal: AbortSignal.timeout(8000) })).json();
    const got = want.filter((b) => { const s = brandSlugs(b.url).find((s) => d.icons?.[s]); return s && (b.icon = toSvg(d, d.icons[s])); });
    if (!got.length) return;
    const rec = save.undo;
    save.undo = undos.amend; // a logo arriving by itself isn't something to undo
    saveBookmarks();
    save.undo = rec;
    if (!body.classList.contains("menu") || M.tab !== "Bookmarks") return;
    // Redraw without pulling focus away: skip while you're typing, else keep focus on the same button.
    const a = document.activeElement;
    if (a?.matches("#menu input, #menu textarea")) return;
    const at = menu.contains(a) && [...a.attributes].find((x) => x.name.startsWith("data-"));
    render(at ? `[${at.name}="${CSS.escape(at.value)}"]` : undefined);
  } catch { /* offline: the favicon stays */ }
}
const ICON_NAMES = {}; // search result picture → "set:name", for the hover title
const siteIcons = (url) => [autoIcon(url), `https://icons.duckduckgo.com/ip3/${host(url)}.ico`, `https://${host(url)}/apple-touch-icon.png`, `https://${host(url)}/favicon.ico`];

// Clock languages, each named in itself (日本語, Deutsch), so you can find yours whatever the browser speaks.
const LOCALES = ["en-NZ", "en-GB", "en-US", "de", "fr", "es", "it", "pt-BR", "nl", "sv", "pl", "uk", "ru", "tr", "ar", "he", "hi", "th", "id", "vi", "zh-CN", "zh-TW", "ja", "ko"];
const langName = (l, inLang = undefined) => { try { return new Intl.DisplayNames(inLang, { type: "language" }).of(l); } catch { return l; } };
// A clock dropdown: "" is the default, which removes the setting.
const clockPick = (k, label, opts) => `<label class="field"><span>${label}</span><select data-clock="${k}">${opts
  .map(([v, s]) => `<option value="${v}"${v === (localStorage[k] || "") ? " selected" : ""}>${s}</option>`).join("")}</select></label>`;

function draw() {
  const p = preset(), t = M.tab;
  const top = `<div class="top"><nav class="tabs" aria-label="Settings sections">${Object.keys(TABS)
    .map((n) => `<button data-tab="${n}"${on(n === t)}>${ic(TAB_ICONS[n])}${n}</button>`).join("")}</nav><button class="x" data-close="1">Done <kbd>Esc</kbd></button></div>`;
  // dir="auto": right-to-left text (Arabic, Hebrew) runs the right way in the box.
  const field = (k, label) => `<label class="field"><span>${label}</span><input data-k="${k}" value="${esc(CONFIG[k])}" placeholder="${esc(DEFAULTS[k])}" dir="auto" autocomplete="off" spellcheck="false"></label>`;
  // Every tab is built the same way: a title and sections in the panel, and a heading with a line and any buttons under the preview.
  const side = (html, cls = "") => `${top}<div class="side${cls}"><header class="intro"><h2>${t}</h2><p>${TABS[t]}</p></header>${html}</div>`;
  const under = (html) => `<div class="under">${html}</div>`;
  const head = (title, says, right = "") => `<div class="head"><h3>${title}</h3>${says ? `<p class="soft">${says}</p>` : ""}${right}</div>`;
  const msg = (text, bad, cls = "") => `<p class="msgline${cls}${bad ? " bad" : ""}" aria-live="polite">${esc(text)}</p>`;
  // A row of buttons with one picked. cols: how many to a line.
  const seg = (key, opts, cur, cols = opts.length, label = "") => `<div class="seg" style="--n:${cols}">${label ? `<span class="soft">${label}</span>` : ""}${opts
    .map(([v, s]) => `<button data-${key}="${v}"${on(v === cur)}>${s}</button>`).join("")}</div>`;
  // A tile with a small cross to remove it.
  const cell = (tile, key, v, name) => `<div class="cell">${tile}<button class="del" data-${key}="${esc(v)}" title="Remove ${esc(name)}" aria-label="Remove ${esc(name)}">${ic('<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>')}</button></div>`;

  if (t === "Motion") return side(`<section><h3>How much moves</h3>${seg("preset", Object.keys(PRESETS).map((k) => [k, k]), p, 2)}
      <p class="desc soft">${p === "Custom" ? `Your own mix: ${motion.length} of ${MOTIONS.length} layers on.` : PRESETS[p].desc}</p></section>
      <section><h3>How strong</h3>${["all", ...motion.filter((m) => m !== "film")].map((m) => {
        const v = pct(levels[m]);
        return `<label class="lvl${m === "all" ? " all" : ""}"><span>${m === "all" ? "All effects" : layerName(m)}</span><input type="range" min="0" max="100" step="5" value="${v}" data-lv="${m}"><output>${v}%</output></label>`;
      }).join("")}<p class="desc soft">${motion.length ? `Turn one layer down, or all of them at once.${motion.includes("film") ? " Film has no strength, it's on or off." : ""}` : "Switch a layer on below to set how strong it is."}</p></section>`)
    + under(`${head("Layers", "Click one to switch it on or off.", `<span class="soft">${motion.length} of ${MOTIONS.length} on</span>`)}
      ${tileRow(MOTIONS.length, MOTIONS.map((m) => `<button role="switch" aria-checked="${motion.includes(m)}" data-m="${m}">${ic(LAYER_ICONS[m])}<b>${layerName(m)}</b><small>${SAYS[m]}</small></button>`).join(""), " layers")}`);
  if (t === "Layout") return side(`<section><h3>Clock</h3>${clockPick("locale", "Language", ["", ...LOCALES].map((l) => [l, l ? langName(l, l) : "Same as the browser"]))}
      ${clockPick("hours", "Hours", [["", "The language's own way"], ["24", "24-hour"], ["12", "12-hour"]])}
      ${clockPick("dateStyle", "Date", [["", "Full"], ["short", "Short"], ["off", "Hidden"]])}
      <p class="desc soft">Only the clock and date change. Your own words stay as you wrote them.</p></section>`)
    + under(`${head("Where the words sit", "Press <kbd>Shift</kbd> <kbd>L</kbd> on the page to flick through them.")}
      ${tileRow(LAYOUTS.length, LAYOUTS.map((l) => `<button data-layout="${l}"${on(l === body.dataset.layout)}>${ic(`<rect x=".6" y=".6" width="30.8" height="18.8" rx="2" opacity=".45"/>${LAYOUT_ICONS[l]}`, "0 0 32 20")}<b>${cap(l)}</b><small>${LAYOUT_SAYS[l]}</small></button>`).join(""), " places")}`);
  if (t === "Text") {
    const mine = new Set(stored("fonts", []).filter((f) => typeof f === "string").map((f) => loadFont(f).name)); // added here, so they can go again
    return side(`<section><h3>What they say</h3>${field("message", "Message")}${field("title", "Tab title (the name on the browser tab)")}
      <p class="desc soft">Any language works. Changes show as you type. Leave one empty to go back to the default.</p></section>
      <section><h3>Tab icon</h3><div class="favrow"><img alt="" src="${esc(favicon())}"><button data-fav="pick">Use your own</button>${localStorage.favicon ? `<button data-fav="reset">Back to Genkan's</button>` : ""}</div>
      ${msg(M.favMsg, M.favBad)}<p class="desc soft">The little picture on the browser tab. A square PNG or SVG looks best.</p></section>`)
    + under(`${head("Font", "", `<form class="addfont"><input name="f" value="${esc(M.fontQ || "")}" placeholder="Add your own: a Google Font name" aria-label="Add a font" autocomplete="off" spellcheck="false"><button>Add</button></form>`)}
      ${msg(M.fontMsg, M.fontBad)}
      <div class="fontrow">${FONTS.map(use).map((f, i) => {
        const tile = `<button data-font="${i}" title="${esc(f.name)}"${on(f.name === setFont.now)}><span dir="auto" style="font-family:'${esc(f.name)}';font-weight:${esc(f.weight)}">${esc(sample())}</span><small>${esc(f.name)}</small></button>`;
        return mine.has(f.name) ? cell(tile, "fontdel", f.name, f.name) : tile;
      }).join("")}</div>`);
  }
  if (t === "Search") return side(`<section><h3>Search with</h3>${tileRow(2, Object.entries(ENGINES)
      .map(([n, u]) => `<button data-engine="${n}"${on(u === CONFIG.searchUrl)}><img alt="" src="icons/engines/${n.toLowerCase()}.svg">${n}</button>`).join(""))}
      ${field("searchUrl", "Or your own search link")}<p class="soft desc">Put %s where the words go, or leave it off and they go on the end.</p>${msg("", false)}</section>`)
    + under(`<div class="pair"><div>${head("Suggestions", "")}${seg("suggest", [["on", "On"], ["off", "Off"]], suggestOn() ? "on" : "off")}
        <p class="desc soft">These come from Google, which sees what you type. With another search engine they start off. Your bookmarks still show either way.</p></div>
      <div>${head("Hint", "")}${field("searchPlaceholder", "What the empty search box says")}</div></div>`);
  if (t === "Bookmarks") {
    const removed = undos.steps.at(-1)?.said; // set while the last change is a removal
    const BM = CONFIG.bookmarks, b = BM[M.bm], now = b && look(b);
    const grid = (srcs, cls = "") => `<div class="icongrid${cls}">${srcs.map((s) => `<button data-icon="${esc(s)}"${on(s === now)} title="${esc(ICON_NAMES[s] || s.match(/design\/([^/]+)\/([^.]+)/)?.slice(1).join(":") || s)}"><img alt="" src="${esc(s)}"></button>`).join("")}</div>`;
    const bmLine = msg(M.bmMsg, M.bmBad, " bmline");
    const input = (k, label, v, ph = "") => `<label class="field"><span>${label}</span><input ${k} value="${esc(v)}" placeholder="${ph}" dir="auto" autocomplete="off" spellcheck="false"></label>`;
    const panel = b ? `<section><h3>Name and link</h3>${input('data-bk="name"', "Name", b.name)}${input('data-bk="url"', "Link", b.url)}${bmLine}
        <div class="bmacts"><button data-move="-1" title="Move earlier" aria-label="Move earlier">←</button><button data-move="1" title="Move later" aria-label="Move later">→</button><button data-hide="1">${b.hidden ? "Show" : "Hide"}</button><button class="danger" data-remove="1">Remove</button></div>
        ${b.hidden ? `<p class="soft">Hidden from the page. It stays here, so you can bring it back.</p>` : ""}</section>
      <section class="iconpick"><h3>Icon</h3>${seg("bmcol", [["all", "Default"], ["mono", "Mono"], ["colour", "Colour"]], b.colour || "all")}${grid([b.icon, ...siteIcons(b.url)].filter(Boolean), " site")}
      <form class="addfont iconsearch"><input name="s" value="${esc(M.iq)}" placeholder="A word, a brand, or a picture link" aria-label="Search icons" autocomplete="off" spellcheck="false"><button>Search</button></form>${seg("pack", PACKS, M.pack || "all").replace('"seg"', '"seg packs"')}
      ${msg(M.iconMsg, M.iconBad)}${grid(M.found, " found")}</section>`
      : M.bm === -2 ? `<section><h3>Add a bookmark</h3><form class="addbm"><div class="peekwrap">${input('name="link"', "Link", M.addLink || "", "wikipedia.org")}<img class="bmpeek" alt="" hidden></div>${input(`name="bname"${M.addName ? ' data-own="1"' : ""}`, "Name (fills in from the link)", M.addName || "")}
        ${bmLine}<button>Add</button></form></section>`
      : `<section class="bmlook"><h3>On the page</h3>${seg("bmcolour", [["mono", "Mono"], ["colour", "Colour"]], localStorage.bmColour || CONFIG.bmColour || "mono", 2, "Icons")}
        ${seg("bmnames", [["auto", "Auto"], ["always", "Always"], ["hover", "Hover"], ["never", "Never"]], localStorage.bmNames || "auto", 4, "Names")}
        ${seg("bmsize", [["s", "Small"], ["m", "Medium"], ["l", "Large"], ["xl", "Huge"]], localStorage.bmSize || "m", 4, "Size")}</section>
        <p class="bmhint">${ic('<path d="M12 4 4 12M4 6.5V12h5.5"/>')}Click a bookmark under the preview to change its icon or name. You can move, hide or remove it there too.</p>
        ${removed ? `<p class="undo">${esc(removed)} <button data-undo="1" title="Ctrl Z">Undo</button></p>` : ""}`;
    return side(panel, b ? " picking" : "")
      + under(`${head("Your bookmarks", "Click to edit, drag to move. The number is its key.", `<span class="headbtns"><button data-bmadd="1"${on(M.bm === -2)}>+ Add</button>${canAskTopSites() ? `<button data-import="1"${M.importing ? " disabled" : ""}>${M.importing ? "Importing…" : "Import top sites"}</button>` : ""}</span>`)}<div class="bmrow">${BM.map((x, i, _, n = BM.slice(0, i + 1).filter((y) => !y.hidden).length) =>
        cell(`<button data-bm="${i}"${x.hidden ? " data-off" : ""} draggable="true"${on(i === M.bm)}>${!x.hidden && n <= 9 ? `<kbd>${n}</kbd>` : ""}<img alt=""${inColour(x) ? "" : ' class="mono"'} src="${esc(look(x))}"><span dir="auto">${esc(x.name)}</span></button>`, "bmdel", i, x.name)).join("")}</div>${M.bm === -1 && M.bmMsg ? bmLine : ""}`);
  }
  if (t === "More") return side(KEY_GROUPS.map(([g, ks]) => `<section><h3>${g}</h3><dl class="keys">${ks.map(([k, says]) => `<dt><kbd>${k}</kbd></dt><dd>${says}</dd>`).join("")}</dl></section>`).join(""))
    + under(`${head("All your settings", "They already follow you anywhere you use Chrome. A file is an extra copy.")}
      <div class="btns"><button data-backup="1">${ic('<path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10"/>')}Save file</button><button data-restore="1">${ic('<path d="M8 13.5v-8M4.5 9 8 5.5 11.5 9M3 2.5h10"/>')}Load file</button><button data-reset="1" class="danger">${ic('<path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8"/>')}Reset all</button></div>
      <p class="desc soft">The file holds your settings and added pictures. Videos stay in this browser. Reset puts Genkan back to how it started, but keeps the pictures and fonts you added.</p>
      ${msg(M.fileMsg, M.fileBad)}${M.sure ? `<div class="sure" role="alert"><p>${esc(M.sure.text)}</p><div class="btns"><button data-sure="yes" class="danger">${M.sure.yes}</button><button data-sure="no">Cancel</button></div></div>` : ""}`);
  return side(`<section><h3>Colour</h3><div class="swatch">${Object.keys(TINTS)
      .map((n) => `<button data-tint="${n}" data-tile="${n}"${on(n === tint)}><span class="pic"></span><span class="nm">${n}</span></button>`).join("")}</div></section>
    <section><h3>New picture</h3>${seg("change", CHANGES, every(), 2)}</section>
    <section><h3>After dark</h3>${seg("night", NIGHTS, localStorage.night || "on")}
      <p class="desc soft">From 9pm to 6am the picture goes darker and warmer.</p></section>
    <section><h3>Opening</h3>${tileRow(3, Object.entries(LOADS).map(([k, n]) => `<button data-load="${k}"${on(k === body.dataset.load)}>${ic(LOAD_ICONS[k])}${n}</button>`).join(""), " loads")}
      <p class="desc soft">How the picture comes up on a new tab. Click one to watch it.</p></section>`)
    + under(`${head("Your pictures", "Click one to show it now.", `<span class="headbtns"><button data-add="1">+ Add</button>${WALLS.length > 1 ? `<button class="danger" data-rmwall="1">${M.rm ? "Sure? Remove it" : "Remove this one"}</button>` : ""}${stored("hiddenWalls", []).length ? `<button data-wallsback="1" title="Show the pictures that came with Genkan again.">Bring back originals</button>` : ""}</span>`)}
      ${msg(M.msg, M.bad)}
      <div class="strip">${WALLS.map((w, i) => `<button data-wall="${i}"${on(i === wallNow)} aria-label="Picture ${i + 1}"></button>`).join("")}</div>`);
}

async function findIcons(text, focus) {
  // Each search gets a number. A slow answer to an older search is dropped, so it can't replace the newer one.
  const id = findIcons.n = (findIcons.n || 0) + 1, old = () => id !== findIcons.n, wait = { signal: AbortSignal.timeout(8000) };
  Object.assign(M, { iq: text, found: [], iconMsg: "Looking…", iconBad: false });
  render(focus);
  if (/^http:\/\//i.test(text)) Object.assign(M, { iconMsg: "That link needs to start with https://", iconBad: true });
  else if (/^https:\/\//i.test(text)) {
    // Only a link that loads as a picture can be an icon.
    const ok = await new Promise((r) => { Object.assign(new Image(), { onload: () => r(true), onerror: () => r(false), src: text }); setTimeout(() => r(false), 8000); });
    if (old()) return;
    Object.assign(M, ok ? { found: [text], iconMsg: "Your own picture. Click it to use it." } : { iconMsg: "That link isn't a picture. Try one that ends in .png, .jpg or .svg.", iconBad: true });
  } else try {
    const only = PACKS.find(([k]) => k === (M.pack || "all"))[2];
    const r = await (await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(text)}&limit=120${only ? `&prefixes=${only}` : ""}`, wait)).json();
    // One request per icon set, not per icon: 120 single .svg loads at once get "429 too many requests" and show as broken pictures.
    const sets = {};
    r.icons.forEach((id) => { const [p, n] = id.split(":"); (sets[p] ||= []).push(n); });
    const svgs = {};
    await Promise.all(Object.entries(sets).map(async ([p, names]) => {
      const d = await (await fetch(`https://api.iconify.design/${encodeURIComponent(p)}.json?icons=${names.map(encodeURIComponent).join(",")}`, wait)).json();
      for (const [n, i] of Object.entries(d.icons || {})) svgs[`${p}:${n}`] = toSvg(d, i);
    }));
    if (old()) return;
    M.found = [...new Set(r.icons.filter((id) => svgs[id]).map((id) => { ICON_NAMES[svgs[id]] = id; return svgs[id]; }))]; // some packs share the same drawing
    M.iconMsg = M.found.length ? `${M.found.length} found. Try another word for more.` : `Nothing for "${text}"${only ? " in this pack" : ""}. Try ${only ? "All, or " : ""}a shorter word.`;
  } catch { if (old()) return; Object.assign(M, { iconMsg: "Couldn't reach the icon search. Check the internet.", iconBad: true }); }
  showFound();
}
// The results go in by themselves: redrawing the whole panel would cut you off while you're typing a name.
function showFound() {
  const t = document.createElement("template");
  t.innerHTML = draw();
  for (const s of [".iconpick > .msgline", ".iconpick > .site", ".iconpick > .found"]) menu.querySelector(s)?.replaceWith(t.content.querySelector(s) || "");
  render.found = M.found;
}

// Thumbnails get the tint baked in too, so the strip matches the page.
// The menu is rebuilt on every click, so thumbnails already made go straight back in (no blank frame while it waits).
const thumbs = new Map();
function paintStrip() {
  const paint = async (el, key, make) => {
    if (thumbs.has(key)) el.style.backgroundImage = thumbs.get(key);
    const url = await make();
    if (url) thumbs.set(key, el.style.backgroundImage = `url("${url}")`);
  };
  menu.querySelectorAll("[data-wall]").forEach((b) => {
    const w = WALLS[b.dataset.wall];
    b.classList.toggle("vid", !!w.video);
    paint(b, `${b.dataset.wall}|${tint}`, async () => { const src = await picOf(w); return src && bake(src, tint, 256); });
  });
  // Colour swatches: the current picture in each colour.
  menu.querySelectorAll("[data-tile]").forEach((b) => {
    paint(b.querySelector(".pic"), `${wallNow}|${b.dataset.tile}|sw`, async () => { const src = await picOf(WALLS[wallNow]); return src && bake(src, b.dataset.tile, 320); });
  });
}

// The menu is redrawn on every click, so a new section gets its own entrance: the tab highlight slides
// from the old tab to the new one, and the section's parts rise in one after another (see #menu.swap in style.css).
function render(focus) {
  const side = menu.querySelector(".side"), sc = side?.scrollTop, strip = menu.querySelector(".strip")?.scrollLeft;
  // The icon results scroll in their own box. Picking one redraws the panel, so keep the box where it was, or the pick drops out of view.
  const found = menu.querySelector(".found")?.scrollTop, sameFound = render.found === M.found;
  render.found = M.found;
  const was = menu.querySelector(".tabs .on"), from = was && [was.offsetLeft, was.offsetWidth], swap = render.tab !== M.tab;
  render.tab = M.tab;
  menu.innerHTML = draw();
  menu.classList.toggle("swap", swap);
  if (sc && !swap) menu.querySelector(".side").scrollTop = sc; // a new section starts at the top
  const newStrip = menu.querySelector(".strip");
  if (strip && newStrip) newStrip.scrollLeft = strip; // only Background has the strip
  newStrip?.querySelector(".on")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (found && sameFound && !swap) menu.querySelector(".found").scrollTop = found; // new results start at the top
  // The highlight lives in the picked tab, so it stays the tab's size when a new font changes the widths.
  const cur = menu.querySelector(".tabs .on"), ind = document.createElement("span");
  ind.className = "ind";
  cur.prepend(ind);
  if (from && swap && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    ind.animate([{ left: from[0] - cur.offsetLeft + "px", width: from[1] + "px" }, { left: "0px", width: cur.offsetWidth + "px" }], { duration: 380, easing: "cubic-bezier(.16, 1, .3, 1)" });
  cur.scrollIntoView({ block: "nearest", inline: "nearest" }); // a narrow window scrolls the tabs sideways
  paintStrip();
  fade(menu.querySelector(".side"));
  if (save.full) warn(save.full);
  if (focus) menu.querySelector(focus)?.focus();
}
// For when something slow finishes (a picture, a font). You may have moved on: another tab is left alone,
// and if you're typing in another box you carry on where you were.
function redraw(tab, focus) {
  if (M.tab !== tab) return;
  const a = document.activeElement, k = a?.matches("#menu input[data-k]") && a.dataset.k, at = k && [a.selectionStart, a.selectionEnd];
  render(k ? `[data-k="${k}"]` : focus);
  if (k) document.activeElement.setSelectionRange?.(...at);
}
// A short line at the bottom of the settings, on any tab. It goes by itself.
function note(text, bad = false) {
  const n = $("#menunote");
  n.textContent = text;
  n.classList.toggle("bad", bad);
  n.classList.add("up");
  clearTimeout(note.t);
  note.t = setTimeout(() => n.classList.remove("up"), 5000);
}
// A setting didn't stick: say so now if the menu's open, or when it next opens.
function warn(text) {
  if (!body.classList.contains("menu")) return void (save.full = text);
  save.full = false;
  note(text, true);
}
// A soft fade at the bottom of the side panel while there's more to scroll to.
const fade = (s) => s?.classList.toggle("more", s.scrollTop + s.clientHeight < s.scrollHeight - 4);
menu.addEventListener("scroll", (e) => e.target.matches?.(".side") && fade(e.target), true);

function toggle(open = !body.classList.contains("menu")) {
  if (!open && menu.contains(document.activeElement)) document.activeElement.blur(); // a link you were still typing gets saved
  body.classList.toggle("menu", open);
  menu.inert = !open;
  // Everything in the small page goes inert except the bookmarks, so their hover still works.
  for (let n = $("#bookmarks"); n !== stage; n = n.parentElement)
    for (const s of n.parentElement.children) if (s !== n) s.inert = open;
  if (open) {
    q.blur();
    M.msg = M.fontMsg = "";
    render(`[data-tab="${M.tab}"]`);
  } else {
    M.sure = null; M.rm = false;
    $("#menunote").classList.remove("up");
    if (toggle.fromGear) $("#gear").focus(); // opened with the keyboard: back where you came from
    toggle.fromGear = false;
  }
  wake();
}

function say(text, bad = false) { M.msg = text; M.bad = bad; }

menu.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.form) return;
  const d = b.dataset, key = Object.keys(d)[0];
  say("");
  M.fontMsg = M.fileMsg = "";
  const sure = M.sure, rm = M.rm;
  M.sure = null;
  M.rm = false;
  if (d.sure) return d.sure === "yes" && sure ? sure.go() : render("[data-reset]"); // a double click's second press finds nothing to confirm
  if (d.close) return toggle(false);
  if (d.add) return pick.click();
  // Any picture can go (one that came with Genkan is hidden, and can come back), and it takes two presses. Indexes shift, so the cached strip thumbnails go too.
  if (d.rmwall) {
    if (!rm) { M.rm = true; return render("[data-rmwall]"); }
    const was = WALLS[wallNow].file;
    return removeWall(wallNow).then(() => { thumbs.clear(); say(was ? "Removed. Ctrl Z brings it back." : "Removed. Ctrl Z brings it back for a day."); render('[data-add="1"]'); }, () => { say("Couldn't remove that one. Try again.", true); render('[data-add="1"]'); });
  }
  if (d.wallsback) return restoreWalls().then(() => { thumbs.clear(); say("The originals are back."); render('[data-add="1"]'); });
  if (d.reset) {
    M.sure = { text: "Sure? Everything goes back to the start, bookmarks too. A backup saves to your downloads first, just in case.", yes: "Yes, reset", go: async () => {
      await copyFirst(() => {
        SETTINGS.filter((k) => k !== "fonts").forEach((k) => save(k, null)); // through save, so sync hears about it
        setTimeout(() => location.reload(), 300); // give the backup download a moment to start
      });
    } };
    return render('[data-sure="no"]');
  }
  if (d.fav === "pick") return pickFav.click();
  if (d.fav === "reset") { save("favicon", null); setFavicon(); Object.assign(M, { favMsg: "Back to Genkan's icon.", favBad: false }); return render('[data-fav="pick"]'); }
  M.favMsg = "";
  if (d.backup) return saveBackup();
  if (d.restore) return loadBackup.click();
  if (d.night) setNight(d.night);
  if (d.tab) M.tab = d.tab;
  else if (d.change) { save("change", d.change); wallOn(wallNow); } // the one you're looking at is where it starts from
  else if (d.wall) { wallOn(+d.wall); showWall(+d.wall); }
  else if (d.tint) { setTint(d.tint).then(paintStrip); }
  else if (d.layout) { save("layout", d.layout); setLayout(d.layout); }
  else if (d.preset) saveMotion(PRESETS[d.preset].on);
  else if (d.load) setLoad(d.load, true);
  else if (d.m) saveMotion(motion.includes(d.m) ? motion.filter((m) => m !== d.m) : [...motion, d.m]);
  else if (d.font) setFont(FONTS[d.font].name);
  else if (d.fontdel) { removeFont(d.fontdel); M.fontMsg = `Removed ${d.fontdel}. Ctrl Z brings it back.`; M.fontBad = false; return render(".addfont input"); }
  else if (d.suggest) save("suggest", d.suggest);
  else if (d.bm) { M.bmMsg = ""; if (+d.bm !== M.bm) return pickBm(+d.bm); M.bm = -1; }
  else if (d.bmadd) { M.bmMsg = ""; M.bm = M.bm === -2 ? -1 : -2; if (M.bm === -2) return render('[name="link"]'); }
  else if (d.import) return importTop();
  else if (d.pack) { M.pack = d.pack; if (M.iq) return findIcons(M.iq, `[data-pack="${d.pack}"]`); }
  else if (d.move) {
    const BM = CONFIG.bookmarks, j = M.bm + +d.move;
    if (j < 0 || j >= BM.length) return;
    [BM[M.bm], BM[j]] = [BM[j], BM[M.bm]];
    M.bm = j;
    saveBookmarks();
  } else if (d.remove || d.bmdel) {
    if (d.bmdel) M.bm = +d.bmdel;
    const [gone] = CONFIG.bookmarks.splice(M.bm, 1);
    M.bm = -1;
    if (ICONS[gone.url] && !CONFIG.bookmarks.some((b) => b.url === gone.url)) { delete ICONS[gone.url]; save("icons", JSON.stringify(ICONS)); }
    saveBookmarks();
    if (undos.steps.length) undos.steps.at(-1).said = `Removed ${gone.name}.`;
    return render("[data-undo]");
  } else if (d.undo) {
    return undo();
  } else if (d.icon) {
    const b = CONFIG.bookmarks[M.bm];
    delete ICONS[b.url];
    if (look(b) !== d.icon) ICONS[b.url] = d.icon; // only kept when it isn't what shows anyway
    save("icons", JSON.stringify(ICONS));
    drawTiles();
  } else if (d.hide || d.bmcol) {
    const b = CONFIG.bookmarks[M.bm];
    if (d.hide) b.hidden ? delete b.hidden : (b.hidden = true);
    else if (d.bmcol === "all") delete b.colour; else b.colour = d.bmcol;
    saveBookmarks();
  } else if (d.bmcolour) { save("bmColour", d.bmcolour); drawTiles(); }
  else if (d.bmnames || d.bmsize) { save(d.bmnames ? "bmNames" : "bmSize", d[key]); bmLook(); }
  else if (d.engine) setWord("searchUrl", ENGINES[d.engine]);
  render(`[data-${key}="${d[key]}"]`);
});
let peekTimer;
// After dark on or off. Shows the night look for a few seconds, so it can be seen in the day.
function setNight(v) {
  save("night", v === "off" ? "off" : null);
  clearTimeout(peekTimer);
  body.classList.add("peek");
  body.classList.toggle("night", v === "on");
  peekTimer = setTimeout(() => { body.classList.remove("peek"); tick(); }, 4000);
}
// --- Backup: every setting in one .json file, plus added pictures as data: URLs (they live in IndexedDB, keyed by addedWalls).
const NOT_IN_BACKUP = ["addedWalls", "wallIndex", "wallSlot", "wallShown", "hiddenHere", "since", "trashWalls", "syncSeen", "syncPending", "searchMoved"];
// SETTINGS (in firstrun.js) is the only settings a file can bring in. Anything else in a file is left out.
const asDataUrl = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(blob); });
// True when the file was made. The pictures go in one at a time, since all of them in one piece of text can be more than a browser allows.
async function saveBackup() {
  try {
    const settings = Object.fromEntries(Object.entries(localStorage).filter(([k]) => !NOT_IN_BACKUP.includes(k)));
    const blobs = await Promise.all(stored("addedWalls", []).map((id) => idb("readonly", (s) => s.get(id)).catch(() => null)));
    const skipped = blobs.filter((b) => b && !b.type.startsWith("image/")).length;
    const walls = (await Promise.all(blobs.filter((b) => b?.type.startsWith("image/")).map(asDataUrl))).filter(Boolean); // videos are too big for a file like this, and a picture that can't be read is left out
    const a = document.createElement("a");
    const start = JSON.stringify({ genkan: 1, since: localStorage.since, saved: new Date().toISOString(), settings }, null, 2).replace(/\n\}$/, ',\n  "walls": [');
    a.href = URL.createObjectURL(new Blob([start, ...walls.flatMap((w, i) => [i ? "," : "", JSON.stringify(w)]), "]\n}"], { type: "application/json" }));
    a.download = `genkan-settings-${new Date().toLocaleDateString("en-CA")}.json`; // en-CA writes 2026-12-23, in your own time zone
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    Object.assign(M, { fileMsg: `Saved. It's in your downloads.${skipped ? ` ${skipped === 1 ? "Your video isn't" : "Your videos aren't"} in it, they're too big.` : ""}`, fileBad: false });
  } catch {
    Object.assign(M, { fileMsg: "Couldn't make that file. There might be too many pictures for the browser to pack up.", fileBad: true });
    return render("[data-backup]"), false;
  }
  render("[data-backup]");
  return true;
}
// Before a reset or a load: keep a copy. If that doesn't work, ask before going on without one.
async function copyFirst(then) {
  if (await saveBackup()) return then();
  M.sure = { text: "Couldn't save a copy of your settings first. Carry on without one?", yes: "Carry on", go: then };
  render('[data-sure="no"]');
}
const loadBackup = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
loadBackup.addEventListener("change", async () => {
  const file = loadBackup.files[0];
  loadBackup.value = "";
  if (!file) return;
  const no = (msg) => { Object.assign(M, { fileMsg: msg, fileBad: true }); render("[data-restore]"); };
  // No size cap (added pictures can make a real backup big), but a quick look at the start skips reading a wrong file whole.
  if (!/"(genkan|tobira)"/.test(await file.slice(0, 200).text())) return no("That file isn't a Genkan settings file.");
  let s, walls;
  try { const j = JSON.parse(await file.text()); s = (j.genkan || j.tobira) && j.settings; walls = j.walls; if (s && !j.since) keepOldLook(s, DEFAULTS); } catch { return no("Couldn't read that file. It might be damaged, or too big for the browser."); }
  if (!s || typeof s !== "object" || Array.isArray(s) || Object.values(s).some((v) => typeof v !== "string")) return no("That file isn't a Genkan settings file.");
  s = Object.fromEntries(Object.entries(s).filter(([k]) => SETTINGS.includes(k)));
  if (!(Array.isArray(walls) && walls.every((w) => typeof w === "string" && w.startsWith("data:image/")))) walls = [];
  const n = SETTINGS.filter((k) => (s[k] ?? null) !== localStorage.getItem(k)).length;
  if (!n && !walls.length) { Object.assign(M, { fileMsg: "That file matches what you've got. Nothing to load.", fileBad: false }); return render("[data-restore]"); }
  // Say what changes before anything does. A new search address gets named, so a shared file can't quietly send your searches somewhere else.
  let to = "";
  try { const u = JSON.parse(s.words || "{}").searchUrl; if (u && u !== CONFIG.searchUrl) to = ` Your searches will go to ${new URL(u).hostname}.`; } catch {}
  // Bookmarks the file adds get named too, so a shared file can't quietly swap in lookalike sites.
  let bm = "";
  try {
    const have = new Set(CONFIG.bookmarks.map((b) => b.url));
    const fresh = JSON.parse(s.bookmarks || "[]").filter((b) => b && webUrl(b.url) && !have.has(b.url)).map((b) => new URL(b.url).hostname.replace(/^www\./, ""));
    const hosts = [...new Set(fresh)];
    if (hosts.length) bm = ` It adds ${hosts.length} bookmark${hosts.length === 1 ? "" : "s"}: ${hosts.slice(0, 4).join(", ")}${hosts.length > 4 ? ` and ${hosts.length - 4} more` : ""}.`;
  } catch {}
  M.sure = { text: `Load this file? It changes ${n} setting${n === 1 ? "" : "s"}${walls.length ? ", plus any pictures in it you don't have yet" : ""}.${to}${bm} Your current settings save to your downloads first.`, yes: "Yes, load it", go: () => copyFirst(async () => {
    // Pictures: add any this browser doesn't have yet. Each one is saved as soon as it's in, so one that fails part way doesn't lose the ones before it.
    if (walls.length) {
      const have = new Set(await Promise.all(stored("addedWalls", []).map((id) => idb("readonly", (st) => st.get(id)).then((b) => b?.type.startsWith("image/") && asDataUrl(b)).catch(() => null))));
      const ids = stored("addedWalls", []);
      try {
        for (const w of walls.filter((w) => !have.has(w))) { const blob = await (await fetch(w)).blob(); ids.push(await idb("readwrite", (st) => st.add(blob))); }
      } catch { /* out of room: keep what made it */ }
      save("addedWalls", JSON.stringify(ids));
    }
    // Swap the settings for the file's. If the browser runs out of room part way, put everything back.
    const before = Object.entries(localStorage);
    try {
      SETTINGS.forEach((k) => localStorage.removeItem(k));
      Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v));
      SETTINGS.forEach((k) => save.after?.(k)); // sync sends the file's settings, not the old ones
      const old = Object.fromEntries(before);
      SETTINGS.forEach((k) => (old[k] ?? null) !== localStorage.getItem(k) && save.undo?.(k, old[k] ?? null, localStorage.getItem(k)));
    } catch {
      localStorage.clear();
      before.forEach(([k, v]) => localStorage.setItem(k, v)); // these fitted before, so they fit again. Not through save(): nothing changed, so there's nothing to undo
      return no("Couldn't load that file, the browser is out of room. Nothing changed.");
    }
    setTimeout(() => location.reload(), 300);
  }) };
  render('[data-sure="no"]');
});

// --- Bookmark editor: the whole list is saved in this browser and replaces config.js's (Reset everything goes back) ---
function saveBookmarks() {
  const s = JSON.stringify(CONFIG.bookmarks);
  save("bookmarks", s === JSON.stringify(DEFAULTS.bookmarks) ? null : s);
  drawTiles();
}
// Chrome shows its own yes/no box (none if already granted). Adds after the user's own, skips hosts already there.
async function importTop() {
  if (M.importing) return; // a second click while Chrome is still asking would import twice
  Object.assign(M, { importing: true, bmMsg: "" });
  render('[data-import="1"]');
  let sites;
  try { sites = await askTopSites(); }
  catch { sites = undefined; }
  M.importing = false;
  if (sites === undefined) Object.assign(M, { bmMsg: "Couldn't read your top sites. Try again in a moment.", bmBad: true });
  else if (!sites) Object.assign(M, { bmMsg: "Chrome said no, so these can't come in.", bmBad: true });
  else if (!sites.length) Object.assign(M, { bmMsg: "Chrome doesn't have any top sites yet.", bmBad: false });
  else {
    const r = mergeSites(CONFIG.bookmarks, sites);
    CONFIG.bookmarks = r.list;
    saveBookmarks(); // no logo search here: that would send the names of your top sites to Iconify. Chrome has their icons already
    Object.assign(M, { bmMsg: importMsg(r.added, r.skipped), bmBad: false });
  }
  render('[data-import="1"]');
}
function pickBm(i) {
  M.bm = i;
  return findIcons(host(CONFIG.bookmarks[i].url).replace(/^(www|app)\./, "").split(".")[0], `[data-bm="${i}"]`);
}
// "wikipedia.org" or a full https:// link → a clean link, or "" when it isn't one.
const toUrl = (v) => {
  if (!isUrl(v)) return "";
  try { return new URL(toHref(v)).href; } catch { return ""; }
};
const siteName = (url) => cap(host(url).replace(/^(www|app)\./, "").split(".")[0]);
// Paste or type a link in Add: the name and icon fill in by themselves, until you type a name of your own.
function autoFill(f, url) {
  if (!f.bname.dataset.own) f.bname.value = url ? siteName(url) : "";
  const peek = f.querySelector(".bmpeek");
  peek.hidden = !url;
  if (url) peek.src = autoIcon(url);
}
const BAD_LINK = "That doesn't look like a link. Try something like wikipedia.org";
function editBm(k, v, done) {
  const b = CONFIG.bookmarks[M.bm], line = menu.querySelector(".bmline");
  if (k === "name") b.name = v || host(b.url);
  else {
    const url = toUrl(v), was = b.url, others = CONFIG.bookmarks.filter((x) => x !== b).map((x) => x.url);
    line.textContent = url ? "" : BAD_LINK;
    line.classList.toggle("bad", !url);
    if (!url || !done || url === was) return; // saved once you're done, not at every half-typed address on the way
    // Icons are kept by address, so take yours along without touching another bookmark's.
    if (ICONS[was]) {
      ICONS[url] ??= ICONS[was];
      if (!others.includes(was)) delete ICONS[was];
      save("icons", JSON.stringify(ICONS));
    }
    b.url = url;
    if (hostOf(url) !== hostOf(was)) { delete b.icon; brandIcons([b]); } // a new site gets its own logo
    setTimeout(showFound, 250); // after the click that ended the typing has landed
  }
  saveBookmarks();
  const row = menu.querySelector(`[data-bm="${M.bm}"]`);
  row.querySelector("span").textContent = b.name;
  row.querySelector("img").src = look(b);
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
  save("words", JSON.stringify(saved));
  CONFIG[k] = v || DEFAULTS[k];
  document.title = CONFIG.title;
  $("#message").textContent = CONFIG.message;
  menu.querySelectorAll(".fontrow span").forEach((s) => (s.textContent = sample()));
  q.placeholder = CONFIG.searchPlaceholder;
}
menu.addEventListener("input", (e) => {
  const k = e.target.dataset.k, v = e.target.value.trim();
  if (e.target.dataset.bk) return editBm(e.target.dataset.bk, v);
  if (e.target.dataset.lv) return setLevel(e.target);
  if (e.target.dataset.clock) return save(e.target.dataset.clock, v || null), tick();
  if (e.target.name === "link") return autoFill(e.target.form, toUrl(v));
  if (e.target.name === "bname") return void (e.target.dataset.own = v ? "1" : "");
  if (!k) return;
  if (k !== "searchUrl") return setWord(k, v);
  const bad = v && !toUrl(v), line = e.target.closest("section").querySelector(".msgline");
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
menu.addEventListener("change", (e) => e.target.dataset.bk === "url" && editBm("url", e.target.value.trim(), true));
function setLevel(r) {
  levels[r.dataset.lv] = +r.value;
  r.nextElementSibling.textContent = r.value + "%";
  save("levels", JSON.stringify(levels));
  setLevels();
}
function saveMotion(list) {
  save("motion", list.join(" "));
  setMotion(list);
}

// Clicking the small page closes the menu.
stage.addEventListener("click", () => body.classList.contains("menu") && toggle(false));
// The bookmarks in the small page stay live for hover, so you can try "On hover", but a click doesn't leave.
$("#bookmarks").addEventListener("click", (e) => { if (body.classList.contains("menu")) { e.preventDefault(); e.stopPropagation(); } });

// A picture has to open before it's kept, and anything wider than the bundled ones (2560px) is shrunk, so tints stay quick.
async function fit(f) {
  const img = new Image(), src = URL.createObjectURL(f);
  img.src = src;
  try {
    await img.decode();
    if (img.naturalWidth <= 2560) return f;
    const c = document.createElement("canvas");
    c.width = 2560;
    c.height = Math.round((img.naturalHeight * 2560) / img.naturalWidth);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
  } catch { return null; } finally { URL.revokeObjectURL(src); }
}

// Adds one file. Returns "" when it worked, or the reason it didn't.
async function addOne(f) {
  const isVid = /^video\/(mp4|webm)$/.test(f.type), bad = "That file isn't a picture or video. Try a JPG, PNG or MP4.";
  const pic = !isVid && f.type.startsWith("image/") && (await fit(f));
  if (!isVid && !pic) return bad;
  if (isVid && f.size > MAX_VIDEO) return "That video's over 50 MB. Try a shorter clip.";
  // A video Chrome can't play (some phone formats) is turned away here, before it's saved.
  const w = isVid && { src: URL.createObjectURL(f), video: true };
  if (w && !(await stillOf(w))) { URL.revokeObjectURL(w.src); return bad; }
  try { await addWall(pic || f, w || undefined); } catch { return "Couldn't save that picture. The browser might be out of room."; }
  return "";
}

pick.addEventListener("change", async () => {
  const files = [...pick.files];
  pick.value = "";
  if (!files.length) return;
  let ok = 0, err = "";
  for (const [i, f] of files.entries()) {
    say(files.length > 1 ? `Adding ${i + 1} of ${files.length}…` : "Checking it…");
    redraw("Background", '[data-add="1"]');
    const e = await addOne(f);
    if (e) err = e; else ok++;
  }
  if (ok) wallOn(WALLS.length - 1);
  say(err ? (ok ? `Added ${ok}, but ${files.length - ok} didn't work. ${err}` : err) : ok > 1 ? `Added ${ok}. They're saved in this browser, so they'll be here next time.` : "Added. It's saved in this browser, so it'll be here next time.", !!err);
  if (M.tab !== "Background" && body.classList.contains("menu")) note(M.msg, M.bad);
  redraw("Background", '[data-add="1"]');
});

// Your own tab icon: shrunk to 64px on a canvas, so a big photo doesn't fill up the browser's storage.
const favicon = () => ((localStorage.favicon || "").startsWith("data:image/png") ? localStorage.favicon : "icon.svg?v=4");
function setFavicon() { document.querySelector('link[rel="icon"]').href = favicon(); }
setFavicon();
const pickFav = Object.assign(document.createElement("input"), { type: "file", accept: "image/*" });
pickFav.addEventListener("change", async () => {
  const f = pickFav.files[0];
  pickFav.value = "";
  if (!f) return;
  const url = URL.createObjectURL(f), img = new Image();
  try {
    if (!f.type.startsWith("image/")) throw 0;
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const c = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), k = 64 / Math.max(img.naturalWidth || 64, img.naturalHeight || 64);
    const w = (img.naturalWidth || 64) * k, h = (img.naturalHeight || 64) * k;
    c.getContext("2d").drawImage(img, (64 - w) / 2, (64 - h) / 2, w, h);
    const icon = c.toDataURL("image/png");
    save("favicon", icon);
    if (localStorage.favicon !== icon) { save.full = false; throw "The browser is out of room, so the icon couldn't be saved."; }
    setFavicon();
    Object.assign(M, { favMsg: "Done. That's your tab icon now.", favBad: false });
  } catch (err) { Object.assign(M, { favMsg: typeof err === "string" ? err : "That file isn't a picture. Try a PNG, JPG or SVG.", favBad: true }); }
  URL.revokeObjectURL(url);
  redraw("Text", '[data-fav="pick"]');
});

// Takes out a font you added. If it was one of Genkan's in another weight, that one comes back.
function removeFont(name) {
  save("fonts", JSON.stringify(stored("fonts", []).filter((x) => typeof x === "string" && loadFont(x).name !== name)));
  const i = FONTS.findIndex((f) => f.name === name), ours = CONFIG.fonts.find((f) => loadFont(f).name === name);
  ours ? (FONTS[i] = loadFont(ours)) : FONTS.splice(i, 1);
  if (setFont.now === name) setFont(ours ? name : FONTS[0]?.name);
}
// A font counts as found when text in it measures differently from the fallback fonts.
function fontFound(name) {
  const g = document.createElement("canvas").getContext("2d"), t = CONFIG.message + " Aa Bb 0123";
  return ["monospace", "serif"].some((fb) => {
    g.font = `20px ${fb}`;
    const w = g.measureText(t).width;
    g.font = `20px "${name}", ${fb}`;
    return g.measureText(t).width !== w;
  });
}
menu.addEventListener("submit", async (e) => {
  e.preventDefault();
  M.favMsg = "";
  if (e.target.classList.contains("addbm")) {
    const f = e.target.elements, url = toUrl(f.link.value.trim());
    const no = !url ? BAD_LINK : CONFIG.bookmarks.some((b) => b.url === url) ? "That one's already in your bookmarks." : "";
    if (no) { Object.assign(M, { bmMsg: no, bmBad: true, addLink: f.link.value, addName: f.bname.value }); return render('[name="link"]'); } // keeps what you typed
    CONFIG.bookmarks.push({ name: f.bname.value.trim() || siteName(url), url });
    Object.assign(M, { bmMsg: "Added. Change its name or icon here.", bmBad: false, addLink: "", addName: "" });
    saveBookmarks();
    brandIcons(CONFIG.bookmarks.slice(-1));
    return pickBm(CONFIG.bookmarks.length - 1);
  }
  if (e.target.classList.contains("iconsearch")) {
    const t = e.target.s.value.trim();
    return t && findIcons(t, ".iconsearch input");
  }
  const text = e.target.f.value.replace(/["'\\;{}<>]/g, "").trim(); // a font name never needs these, and they could break out of the CSS
  if (!text) { Object.assign(M, { fontMsg: "Type a font name first.", fontBad: true }); return render(".addfont input"); }
  const f = loadFont(text), i = FONTS.findIndex((x) => x.name === f.name);
  if (i >= 0 && FONTS[i].weight === f.weight) setFont(f.name);
  else { // a new font, or one you have in a new weight ("Inter:700")
    Object.assign(M, { fontMsg: "Looking for it…", fontBad: false, fontQ: text }); // fontQ keeps what you typed in the box
    render(".addfont input");
    use(f);
    const looked = (f.link?.isConnected ? new Promise((ok) => { f.link.onload = f.link.onerror = ok; }) : Promise.resolve())
      .then(() => document.fonts.load(`${f.weight} 20px "${f.name}"`, CONFIG.message + "Aa")).catch(() => {});
    await Promise.race([looked, new Promise((ok) => setTimeout(ok, 6000))]); // a slow line gives up rather than hang on "Looking…"
    if (!fontFound(f.name)) {
      f.link?.remove();
      if (f.face) document.fonts.delete(f.face);
      M.fontMsg = `Couldn't find "${text}". Check the spelling on fonts.google.com, or put the file in /fonts.`;
      M.fontBad = true;
      return redraw("Text", ".addfont input");
    }
    i < 0 ? FONTS.push(f) : (FONTS[i] = f);
    save("fonts", JSON.stringify([...stored("fonts", []).filter((x) => typeof x === "string" && loadFont(x).name !== f.name), text]));
    setFont(f.name);
    M.fontQ = "";
  }
  M.fontMsg = `${f.name} is in. Press Shift F on the page to flick through fonts.`; M.fontBad = false;
  redraw("Text", `[data-font="${FONTS.findIndex((x) => x.name === f.name)}"]`);
});

// Settings changed in another Genkan tab: reload this one, so it can't later save its old copy over them.
// A tab you can see waits until you leave it. wallIndex is left out, or every new tab would reload the rest.
// Sync (sync.js) uses refreshSoon too, for changes from another computer.
let stale = false;
function refreshSoon() { if (document.hidden) location.reload(); else stale = true; }
addEventListener("storage", (e) => [...SETTINGS, "addedWalls", "hiddenHere"].includes(e.key) && refreshSoon());
document.addEventListener("visibilitychange", () => stale && document.hidden && location.reload());

// --- Undo (Ctrl+Z, or Cmd+Z on a Mac): puts the settings back as they were, then reloads so the page matches. ---
const undos = undoHistory([...SETTINGS, "addedWalls", "hiddenHere", "wallIndex"], (() => { try { return JSON.parse(sessionStorage.undo || "[]"); } catch { return []; } })());
const recordUndo = (k, was, now) => body.classList.contains("menu") && undos.remember(k, was, now, { tab: M.tab, wall: wallNow });
save.undo = recordUndo;
addEventListener("pagehide", () => {
  // Out of room: the oldest steps go first.
  for (let s = undos.steps.slice(); ; s.shift()) try { return void (sessionStorage.undo = JSON.stringify(s)); } catch { if (!s.length) return; }
});
// A click or drop starts a new step. So does typing in a different box.
let typedIn;
for (const t of ["click", "submit", "drop", "change"]) menu.addEventListener(t, () => { typedIn = null; if (t !== "change") undos.next(); }, true);
menu.addEventListener("input", (e) => { if (e.target !== typedIn) undos.next(); typedIn = e.target; }, true);
const UNDID = { tint: "colour", change: "new picture", night: "after dark", load: "opening", motion: "layers", levels: "strength", layout: "layout", locale: "clock", hours: "clock", dateStyle: "clock",
  words: "words", favicon: "tab icon", font: "font", fonts: "fonts", suggest: "suggestions", icons: "icon", bookmarks: "bookmarks", bmColour: "icon look", bmNames: "icon names", bmSize: "icon size",
  hiddenWalls: "pictures", hiddenHere: "pictures", addedWalls: "pictures", wallIndex: "picture" };
async function undo() {
  const step = !undo.busy && undos.pop();
  if (!step) return;
  const all = Object.keys(step.was), ks = undoable(step, (k) => localStorage.getItem(k)), pictured = "wallIndex" in step.was;
  // The picture on screen isn't checked: every new tab moves it on.
  const real = all.filter((k) => k !== "wallIndex"), back = ks.filter((k) => k !== "wallIndex");
  if (real.length && !back.length) return note("That's been changed somewhere else since, so it stays as it is.");
  undo.busy = true; // the page is about to reload: a second Ctrl+Z before then would undo twice
  save.undo = null;
  const added = stored("addedWalls", []);
  back.forEach((k) => save(k, step.was[k]));
  let now = stored("addedWalls", []), said = back.length > 4 ? "everything from that change" : UNDID[back[0] || "wallIndex"];
  if (back[0] === "words" && step.tab === "Search") said = "search";
  if (back.includes("addedWalls")) {
    // A picture removed over a day ago has been cleared out, so leave it off rather than show a blank one.
    const have = await idb("readonly", (s) => s.getAllKeys()).catch(() => null);
    if (have && now.some((id) => !have.includes(id))) {
      save("addedWalls", JSON.stringify((now = now.filter((id) => have.includes(id)))));
      said = "what it could. That picture was cleared out after a day";
    }
  }
  trashWalls(added.filter((id) => !now.includes(id))); // an undone "add" gets cleared out like a removal
  wallStay(pictured && back.length === real.length ? step.wall : wallNow);
  sessionStorage.reopen = step.tab || M.tab; // back to the tab it happened on, so you see it
  sessionStorage.undone = `Undid ${said}.`;
  location.reload();
}

document.addEventListener("keydown", (e) => {
  // In a text box, Ctrl+Z stays the box's own undo.
  if (e.defaultPrevented) return; // the comma in "2,000" went to the search box
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "z" && body.classList.contains("menu")
    && !e.target.closest?.("textarea,input:not([type=range])")) { e.preventDefault(); if (!e.repeat) undo(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const open = body.classList.contains("menu");
  if (e.key === "Escape" && open) { e.preventDefault(); toggle(false); }
  else if (e.key === "," && !e.target.closest?.("input,textarea,[contenteditable]")) { e.preventDefault(); toggle(); }
});

$("#gear").addEventListener("click", (e) => { toggle.fromGear = !e.detail; toggle(true); }); // detail 0: pressed with the keyboard
// Hide icon choices that fail to load. (An onerror="" attribute is blocked in the extension, so listen here.)
menu.addEventListener("error", (e) => e.target.closest?.(".icongrid button")?.setAttribute("hidden", ""), true);

// Sync changed the search address from another computer: say so once, since searches now go somewhere new.
if (localStorage.searchMoved) {
  const note = Object.assign(document.createElement("div"), { id: "syncnote", role: "status" });
  note.append(`Your searches now go to ${localStorage.searchMoved}, set on another computer.`, Object.assign(document.createElement("button"), { textContent: "Got it", onclick: () => { localStorage.removeItem("searchMoved"); note.remove(); } }));
  document.body.append(note);
}

// Back from an undo: the menu opens where you were, without playing any of its entrances again.
if (sessionStorage.reopen) {
  M.tab = render.tab = sessionStorage.reopen;
  delete sessionStorage.reopen;
  $("#scene").style.setProperty("--in", "none");
  [stage, menu].forEach((el) => (el.style.transition = "none"));
  toggle(true);
  requestAnimationFrame(() => requestAnimationFrame(() => [stage, menu].forEach((el) => (el.style.transition = ""))));
  if (sessionStorage.undone) note(sessionStorage.undone);
  delete sessionStorage.undone;
}
