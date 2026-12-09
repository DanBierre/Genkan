// Runs before app.js: works out "new user?" before app.js saves anything, and holds the top-sites helpers.
// Every key the settings menu saves, backs up and resets.
const SETTINGS = ["font", "fonts", "layout", "tint", "motion", "change", "load", "words", "icons", "bookmarks", "night", "bmColour", "bmNames", "bmSize", "levels", "favicon", "locale", "hours", "dateStyle", "hiddenWalls"];

// app.js saves wallIndex on every load (and font did, before 0.3.1), so neither says someone has set things up.
function isNewUser(store) {
  return ![...SETTINGS, "addedWalls", "welcomed"].some((k) => k !== "font" && store[k] != null);
}
const FIRST_RUN = typeof document !== "undefined" && isNewUser(localStorage);
if (typeof document !== "undefined") document.documentElement.classList.add("boot"); // app.js takes it off after the first frames
if (FIRST_RUN) document.documentElement.classList.add("first"); // keeps the page hidden until the welcome is up (welcome.js)

const hostOf = (url) => new URL(url).hostname.replace(/^www\./, "");

// "Inbox (3) - you@gmail.com - Gmail" → "Gmail". Falls back to the host: www.github.com → "Github".
function tidyName(title, url) {
  const parts = (title || "").replace(/^\(\d+\)\s*/, "").split(/ [-|—] /).map((p) => p.trim());
  const fits = (p) => p.length >= 1 && p.length <= 18;
  // The part that names the site wins ("Facebook - log in or sign up"). mail.google.com → "google", so Gmail falls through.
  const brand = hostOf(url).split(".").slice(-2)[0];
  const name = parts.find((p) => fits(p) && !p.includes("@") && p.toLowerCase().includes(brand))
    ?? [parts[parts.length - 1], parts[0]].find(fits);
  if (name) return name;
  const h = hostOf(url).split(".")[0];
  return h.charAt(0).toUpperCase() + h.slice(1);
}

function pickTopSites(list, n = 8) {
  const seen = new Set(), out = [];
  for (const s of list) {
    let u; try { u = new URL(s.url); } catch { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    const h = hostOf(s.url);
    if (seen.has(h)) continue;
    seen.add(h);
    out.push({ name: tidyName(s.title, s.url), url: s.url });
    if (out.length === n) break;
  }
  return out;
}

function mergeSites(have, add) {
  const hosts = new Set(have.map((b) => { try { return hostOf(b.url); } catch { return b.url; } }));
  const list = have.slice();
  let added = 0, skipped = 0;
  for (const s of add) {
    const h = hostOf(s.url);
    if (hosts.has(h)) { skipped++; continue; }
    hosts.add(h); list.push(s); added++;
  }
  return { list, added, skipped };
}

function importMsg(added, skipped) {
  if (!added) return "Nothing new, they're all here already.";
  const a = `Added ${added} site${added === 1 ? "" : "s"}.`;
  return skipped ? `${a} ${skipped} ${skipped === 1 ? "was" : "were"} already here.` : a;
}

// chrome.topSites only exists once the permission is granted, so ask about chrome.permissions instead.
const canAskTopSites = () => !!globalThis.chrome?.permissions;

// Only call from a click: Chrome shows its own box (none if already granted). null means Chrome said no.
async function askTopSites() {
  const ok = await chrome.permissions.request({ permissions: ["topSites"] });
  if (!ok) return null;
  return pickTopSites(await chrome.topSites.get());
}

if (typeof module !== "undefined") module.exports = { SETTINGS, isNewUser, tidyName, pickTopSites, mergeSites, importMsg };
