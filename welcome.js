// First-open welcome: five short steps over the wallpaper (sites, picture, motion, type, search). Shows once, only for
// someone with no saved settings. ?welcome shows it anyway for testing, and keeps none of its picks.
// Every pick goes through the page's own setters and keys, so the settings menu shows it straight away.
(async () => {
  const TEST = new URLSearchParams(location.search).has("welcome");
  if (!FIRST_RUN && !TEST) return;
  if (!TEST && await syncReady) return; // settings came from another computer, and the tab is reloading with them
  if (TEST) save.off = true;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raw = (k) => localStorage.getItem(k);

  const d = document.createElement("dialog");
  d.className = "welcome";
  d.setAttribute("aria-label", "Welcome to Genkan");
  d.innerHTML = `<div class="w-shade"></div><div class="w-col"></div><p class="w-live" role="status"></p>`;
  const col = d.querySelector(".w-col"), live = d.querySelector(".w-live");
  // sites: which choice is picked. said: "no" or "empty" once Chrome has answered. list: the top sites, once read.
  // mine: sites added here, kept on top of either choice. typed / msg: the add box, kept across a redraw.
  // colour: the icon look, kept here too, since the test run saves nothing for the icons to read.
  const state = { step: 0, sites: canAskTopSites() ? "top" : "starters", said: null, list: null, mine: [], typed: "", msg: "",
    colour: raw("bmColour") || CONFIG.bmColour || "mono" };
  let closed = false;

  // Skip puts a step back how it was when the welcome first reached it, then moves on.
  const snap = {};
  const keep = (...ks) => Object.fromEntries(ks.map((k) => [k, raw(k)]));
  const take = {
    1: () => ({ keys: keep("bookmarks", "bmColour", "bmNames", "bmSize"), list: CONFIG.bookmarks.map((b) => ({ ...b })), colour: state.colour }),
    2: () => ({ keys: keep("tint", "wallIndex", "wallSlot", "change", "night"), tint, wall: wallNow }),
    3: () => ({ keys: keep("motion", "load"), motion: [...motion], load: body.dataset.load }),
    4: () => ({ keys: keep("font", "layout", "words"), font: raw("font"), layout: body.dataset.layout, message: CONFIG.message }),
    5: () => ({ keys: keep("words"), url: CONFIG.searchUrl }),
  };
  function undo(n) {
    const s = snap[n];
    if (n === 1) { CONFIG.bookmarks = s.list; state.colour = s.colour; }
    if (n === 2) { showWall(s.wall); setTint(s.tint); }
    if (n === 3) { setMotion(s.motion); setLoad(s.load); }
    if (n === 4) { setFont(s.font); setLayout(s.layout); setWord("message", s.message); }
    if (n === 5) setWord("searchUrl", s.url);
    Object.entries(s.keys).forEach(([k, v]) => save(k, v)); // after the setters, since they save too
    if (n === 1) { drawTiles(); bmLook(); } // these read the keys just put back
    if (n === 2) { clearTimeout(peekTimer); body.classList.remove("peek"); tick(); }
  }

  const choice = (site, name, sub, extra = "", off = false) => `
    <li class="${off ? "off" : ""}"><button class="w-opt" role="radio" aria-checked="${state.sites === site}" data-site="${site}"${off ? " disabled" : ""}>
      <span class="tk"></span><span><span class="n">${name}</span><span class="sub">${sub}</span>${extra}</span></button></li>`;
  const foot = (n) => `
    <div class="w-foot"><span class="meta">Step ${n} of ${LAST}</span><span class="steps">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span>
      <span class="gap"></span><button class="wb" data-go="skip">Skip</button><button class="wb main" data-go="next">${n === LAST ? "Done" : "Next"}</button></div>`;
  const pressed = (on) => `${on ? " on" : ""}" aria-pressed="${on}`;
  const LAST = 5, SMALL = [1, 4, 5]; // steps that show the small live page
  // A row of buttons, one picked: lbl puts a heading above, row puts a small name in front.
  const btns = (key, pairs, now) => pairs.map(([v, s]) => `<button class="wb${pressed(v === now)}" data-${key}="${esc(v)}">${s}</button>`).join("");
  const lbl = (name, key, pairs, now) => `<p class="lbl">${name}</p><div class="seg">${btns(key, pairs, now)}</div>`;
  const row = (name, key, pairs, now, cols = pairs.length) => `<div class="row"><span>${name}</span><div class="seg" style="--n:${cols}">${btns(key, pairs, now)}</div></div>`;
  const same2 = (list) => list.map((v) => [v, v]);
  // An icon as the page will show it: the real favicon in colour, else the plain one, greyed.
  const shot = (s) => state.colour === "colour" ? ` src="${esc(ICONS[s.url] || (GLOBES.has(s.url) && s.icon) || autoIcon(s.url))}"` : ` class="mono" src="${esc(pic(s))}"`;
  // Small drawings of where each layout puts things.
  const SKETCH = {
    wake: '<rect x="6" y="4.5" width="8" height="1.6"/><rect x="7.5" y="7.4" width="5" height="1"/><rect x="2.5" y="10.4" width="3.5" height="1.1"/>',
    corner: '<rect x="2.5" y="6.6" width="6" height="2"/><rect x="2.5" y="10" width="4.5" height="1"/>',
    rail: '<rect x="2.5" y="3" width="5" height="1.2"/><rect x="2.5" y="5.6" width="4" height=".9"/><rect x="2.5" y="7.6" width="4" height=".9"/><rect x="2.5" y="9.6" width="4" height=".9"/>',
    horizon: '<rect x="13" y="6.8" width="4.5" height="1.6"/><rect x="2.5" y="10" width="15" height="1.1"/>',
  };
  const sketch = (l) => `<svg viewBox="0 0 20 14" aria-hidden="true"><rect class="f" x=".5" y=".5" width="19" height="13" rx="2"/>${SKETCH[l] || ""}</svg>${cap(l)}`;

  const STEPS = [
    () => `<div class="w-body"><h2 class="big">Hey, welcome<br>to Genkan</h2>
      <p class="lede">Let's make this new tab yours. Pick your sites, a picture, how much moves, a font and a search engine, and you're away. Change any of it later in settings.</p></div>
      <div class="w-foot"><span class="meta">Takes about a minute</span><span class="gap"></span>
      <button class="wb" data-go="later">Not now</button><button class="wb main" data-go="next">Begin</button></div>`,
    () => {
      const strip = (list) => list.map((s) => `<img alt="" title="${esc(s.name)}"${shot(s)}>`).join("");
      const icons = state.list ? strip(state.list) : "<i></i>".repeat(8);
      const no = state.said === "no";
      const note = no ? "No worries. Add sites any time in settings." : state.said === "empty" ? "Chrome doesn't have any top sites yet, so the starters stay." : "";
      return `<h2>Your sites</h2>
        <p class="lede">Your go-to sites, one click away under the search box. Bring in the ones you use most, or start with a few basics.</p>
        <ul class="opts" role="radiogroup" aria-label="Your sites">
          ${canAskTopSites() ? choice("top", "Use my top sites", no ? "Chrome said no, so these can't come in" : "Your 8 most visited, straight from Chrome", `<span class="bm">${icons}</span>`, no) : ""}
          ${choice("starters", "Keep the starters", "Google, YouTube, Gmail and a few more", `<span class="bm">${strip(DEFAULTS.bookmarks)}</span>`)}
        </ul>${note ? `<p class="note" role="status">${note}</p>` : ""}
        <p class="lbl">Add your own</p>
        <form class="w-add"><input name="link" value="${esc(state.typed)}" placeholder="wikipedia.org" aria-label="Link to add" autocomplete="off" spellcheck="false"><button class="wb">Add</button></form>
        ${state.msg ? `<p class="note bad" role="status">${state.msg}</p>` : ""}
        ${state.mine.length ? `<ul class="mine">${state.mine.map((s, i) => `<li><img alt=""${shot(s)}><span>${esc(s.name)}</span>
          <button data-drop="${i}" aria-label="Remove ${esc(s.name)}"><svg viewBox="0 0 16 16"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg></button></li>`).join("")}</ul>` : ""}
        <p class="lbl">How they look</p><div class="rows">
          ${row("Icons", "bmcolour", [["mono", "Mono"], ["colour", "Colour"]], state.colour)}
          ${row("Names", "bmnames", [["auto", "Auto"], ["always", "Always"], ["hover", "Hover"], ["never", "Never"]], raw("bmNames") || "auto")}
          ${row("Size", "bmsize", [["s", "Small"], ["m", "Medium"], ["l", "Large"], ["xl", "Huge"]], raw("bmSize") || "m")}</div>`;
    },
    () => `<h2>Your picture</h2><p class="lede">Pick the one to start with. The rest take turns, unless you keep it. From 9pm to 6am it can go darker and warmer.</p>
      <p class="lbl">Picture</p><div class="thumbs">${WALLS.slice(0, 8).map((w, i) => `<button class="thumb${pressed(i === wallNow)}" data-wall="${i}" aria-label="Picture ${i + 1}"></button>`).join("")}</div>
      ${lbl("Colour", "tint", same2(Object.keys(TINTS)), tint)}
      <p class="lbl">When it changes</p><div class="rows">
        ${row("New picture", "change", CHANGES, every(), 2)}
        ${row("After dark", "night", NIGHTS, raw("night") || "on")}</div>`,
    () => {
      const p = preset();
      return `<h2>Your motion</h2><p class="lede">The picture can sit still or come alive a bit. Pick how much moves, and how it comes in on a new tab.</p>
        ${lbl("How much moves", "preset", same2(Object.keys(PRESETS)), p)}
        <p class="note">${p === "Custom" ? "Your own mix. Fine-tune each layer in settings." : PRESETS[p].desc}</p>
        ${lbl("Opening", "load", Object.entries(LOADS), body.dataset.load)}`;
    },
    () => `<h2>Your type</h2><p class="lede">Pick a font for the clock and message, where they sit, and what the message says.</p>
      ${FONTS.length ? `<div class="fonts${fontsDone ? "" : " wait"}">${FONTS.map((f) => `<button class="font${pressed(f.name === setFont.now)}" data-font="${esc(f.name)}">
        <b style="font-family:&quot;${esc(f.name)}&quot;;font-weight:${f.weight}">9:41</b><small>${esc(f.name)}</small></button>`).join("")}</div>` : ""}
      ${lbl("Layout", "layout", LAYOUTS.map((l) => [l, sketch(l)]), body.dataset.layout)}
      <p class="lbl">Message</p><div class="w-add"><input class="w-msg" value="${esc(CONFIG.message)}" placeholder="${esc(DEFAULTS.message)}" aria-label="Message" autocomplete="off" maxlength="80"></div>`,
    () => `<h2>Your search</h2><p class="lede">Where the search box sends you. Start typing anywhere on the page to search.</p>
      ${lbl("Search with", "engine", same2(Object.keys(ENGINES)), Object.keys(ENGINES).find((k) => ENGINES[k] === CONFIG.searchUrl))}
      <p class="note">Suggestions as you type come from Google, so they're only on with Google. You can change that in settings.</p>`,
  ];

  function draw(focusSel) {
    const n = state.step, moved = d.dataset.step != null && d.dataset.step !== String(n);
    if (n) snap[n] ??= take[n]();
    col.innerHTML = n ? `<button class="wb w-back" data-go="back">Back</button><div class="w-body">${STEPS[n]()}</div>${foot(n)}` : STEPS[0]();
    d.dataset.step = n; d.classList.toggle("small", SMALL.includes(n));
    if (SMALL.includes(n)) fit(); // these steps show a small copy of the page, so each pick can be seen
    // Focus lands on Next, so a screen reader would skip the new heading: say it here instead.
    if (n) live.textContent = `Step ${n} of ${LAST}. ${col.querySelector("h2").textContent}. ${col.querySelector(".lede").textContent}`;
    // Small copies, shared with the menu's strip. Ones already made go straight in, so a pick doesn't blink them.
    if (n === 2) WALLS.slice(0, 8).forEach(async (w, i) => {
      const key = `${i}|${tint}`, put = (v) => { const b = col.querySelector(`[data-wall="${i}"]`); if (b) b.style.backgroundImage = v; };
      if (thumbs.has(key)) return put(thumbs.get(key));
      const src = await picOf(w), url = src && (await bake(src, tint, 256));
      if (url) { thumbs.set(key, `url("${url}")`); put(thumbs.get(key)); }
    });
    if (n >= 3) loadFonts();
    if (n === 4) loadFonts().then(() => col.querySelector(".fonts")?.classList.remove("wait")); // tiles show once, in their own fonts
    // A new step slides up gently; a pick on the same step redraws in place.
    if (moved && !calm()) [...col.children].filter((c) => !c.matches(".w-foot")).forEach((c) =>
      c.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }));
    col.querySelectorAll(GROUPS).forEach((g) => rove(g));
    // A new step starts at its heading; focusing Next at the bottom would scroll a short screen past it.
    (focusSel && col.querySelector(focusSel) || col.querySelector('[data-go="next"]')).focus({ preventScroll: moved });
    if (moved) col.scrollTop = 0;
  }
  // Most picks show live: mark the picked button without redrawing, so focus stays put.
  function mark(b) {
    b.parentElement.querySelectorAll("button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    rove(b.parentElement, b);
  }
  // Each row of choices is one Tab stop (the picked one, else the first), and arrows move inside it.
  const GROUPS = ".opts, .thumbs, .seg, .fonts";
  function rove(g, to) {
    const bs = [...g.querySelectorAll("button:not(:disabled)")];
    to ??= bs.find((b) => b.matches('.on, [aria-checked="true"]')) || bs[0];
    bs.forEach((b) => (b.tabIndex = b === to ? 0 : -1));
  }

  // Your own sites go after the chosen ones, minus any already there.
  const same = (a, b) => (toUrl(a) || a) === (toUrl(b) || b); // "github.com" and "https://github.com/" are one site
  const plus = (list) => [...list, ...state.mine.filter((m) => !list.some((b) => same(b.url, m.url)))];
  function addSite(f) {
    const v = f.link.value.trim(), url = toUrl(v);
    const no = !url ? BAD_LINK : state.mine.some((b) => same(b.url, url)) ? "That one's already in." : "";
    Object.assign(state, no ? { typed: v, msg: no } : { typed: "", msg: "" });
    if (!no) state.mine.push({ name: siteName(url), url });
    draw('.w-add input');
    return !no;
  }
  async function sitesNext() {
    const typed = col.querySelector(".w-add"); // a link typed but not added yet still counts
    if (typed.link.value.trim() && !addSite(typed)) return;
    if (state.sites === "top") {
      col.classList.add("wait");
      col.querySelectorAll("button").forEach((b) => (b.disabled = true));
      const sites = await askTopSites().catch(() => null);
      if (closed) { // a yes that came after the welcome closed still counts
        if (sites?.length && !TEST) { CONFIG.bookmarks = plus(sites); saveBookmarks(); }
        return;
      }
      col.classList.remove("wait");
      if (sites?.length) {
        state.list = sites;
        CONFIG.bookmarks = plus(sites);
        saveBookmarks();
        brandIcons(state.mine);
        state.step = 2;
        return draw();
      }
      Object.assign(state, { said: sites ? "empty" : "no", sites: "starters" });
      return draw('[data-go="next"]');
    }
    CONFIG.bookmarks = plus(DEFAULTS.bookmarks.map((b) => ({ ...b }))); // copies, so edits never touch DEFAULTS
    if (state.mine.length) { saveBookmarks(); brandIcons(state.mine); }
    else { save("bookmarks", null); drawTiles(); }
    state.step = 2;
    draw();
  }
  function next() {
    if (state.step === LAST) return close(true);
    state.step++;
    draw();
  }

  col.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    const k = b.dataset;
    if (k.drop) { state.mine.splice(+k.drop, 1); return draw(".w-add input"); }
    if (k.site) { state.sites = k.site; return draw(`[data-site="${k.site}"]`); }
    if (k.wall) { mark(b); wallOn(+k.wall); return showWall(+k.wall); }
    if (k.tint) { mark(b); return setTint(k.tint); }
    if (k.font) { mark(b); return setFont(k.font); }
    if (k.layout) { mark(b); save("layout", k.layout); return setLayout(k.layout); }
    if (k.bmcolour) { state.colour = k.bmcolour; save("bmColour", k.bmcolour); drawTiles(); return draw(`[data-bmcolour="${k.bmcolour}"]`); } // redraw the icons
    if (k.bmnames || k.bmsize) { mark(b); save(k.bmnames ? "bmNames" : "bmSize", k.bmnames || k.bmsize); return bmLook(); }
    if (k.change) { mark(b); save("change", k.change); return wallOn(wallNow); }
    if (k.night) { mark(b); return setNight(k.night); }
    if (k.preset) { saveMotion(PRESETS[k.preset].on); return draw(`[data-preset="${k.preset}"]`); } // redraw for its line
    if (k.load) { mark(b); return setLoad(k.load, true); }
    if (k.engine) { mark(b); return setWord("searchUrl", ENGINES[k.engine]); }
    if (k.go === "later") return close(false);
    if (k.go === "back") { state.step--; return draw(); }
    if (k.go === "skip") { undo(state.step); return next(); }
    if (k.go === "next") return state.step === 1 ? sitesNext() : next();
  });

  col.addEventListener("submit", (e) => { e.preventDefault(); addSite(e.target); });
  col.addEventListener("input", (e) => e.target.matches(".w-msg") && setWord("message", e.target.value));

  // On the window, before anything else: the page's shortcuts never see a key while the welcome is up,
  // even when focus has dropped to the page behind (a click on empty space does that).
  function keys(e) {
    e.stopPropagation();
    if (e.key === "Escape") { e.preventDefault(); return close(false); }
    if (e.target.matches?.("input")) return; // typing a link or the greeting
    if (e.keyCode === 229 && !e.isComposing) { // first key of an IME (Japanese and so on): let it compose in search
      close(false);
      return startSearch("");
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key.length === 1 && e.key !== " ") { // typing to search: the welcome gets out of the way
      e.preventDefault();
      close(false);
      return startSearch(e.key);
    }
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const g = document.activeElement?.closest(GROUPS);
    if (!dir || !g || !col.contains(g)) return;
    e.preventDefault();
    const bs = [...g.querySelectorAll("button:not(:disabled)")], to = bs[(bs.indexOf(document.activeElement) + dir + bs.length) % bs.length];
    if (g.matches(".opts")) return to.click(); // radios: the arrow picks too, as screen readers expect
    rove(g, to);
    to.focus();
  }
  const other = (e) => e.key === "welcomed" && e.newValue && close(false); // finished in another tab

  // The small page: the whole new tab scaled down into the room right of the column, over its own copy of the picture.
  function fit() {
    const W = innerWidth, H = innerHeight, x = Math.min(460, W / 2) + 24, room = W - x - 40;
    const k = Math.max(.2, Math.min(room / W, (H - 120) / H)), m = $("main");
    m.style.setProperty("--ps", k);
    m.style.setProperty("--px", `${x + (room - W * k) / 2}px`);
    m.style.setProperty("--py", `${(H - H * k) / 2}px`);
    m.style.setProperty("--shot", $("#wall").style.backgroundImage || "none");
  }
  const refit = () => SMALL.includes(state.step) && fit();
  addEventListener("resize", refit);

  function close(done) {
    if (closed) return;
    closed = true;
    removeEventListener("keydown", keys, true);
    removeEventListener("storage", other);
    removeEventListener("resize", refit);
    save.off = false;
    if (!TEST && !raw("welcomed")) save("welcomed", "1");
    if (done) $("#message").textContent = "You're all set.";
    // Focus goes back to the page, not the search box, so the hotkeys (Shift L, 1–9) work straight away.
    // Typing a letter still starts a search.
    if (calm()) return d.remove(), document.activeElement?.blur();
    // Out of the modal first, so the page works straight away, then fade.
    d.inert = true;
    d.close();
    d.show();
    document.activeElement?.blur();
    d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-out", fill: "forwards" });
    setTimeout(() => d.remove(), 320); // a timer, since film mode pauses animations and they never "finish"
  }

  // Fonts load from step 3, so step 4 shows each in its own font straight away (not a stand-in, then a jump).
  let fontsDone = false, fontsIn;
  function loadFonts() { return (fontsIn ??= Promise.all(FONTS.map((f) => fontReady(use(f)))).then(() => (fontsDone = true))); }

  d.addEventListener("cancel", (e) => { e.preventDefault(); close(false); });
  addEventListener("keydown", keys, true);
  addEventListener("storage", other);
  document.body.append(d);
  d.showModal();
  draw();
})().finally(() => document.documentElement.classList.remove("first"));
