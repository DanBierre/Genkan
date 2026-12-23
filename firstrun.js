// Runs before app.js: works out "new user?" before app.js saves anything, and holds the top-sites helpers.
// Every key the settings menu saves, backs up and resets.
const SETTINGS = ["font", "fonts", "layout", "tint", "motion", "change", "load", "words", "icons", "bookmarks", "night", "bmColour", "bmNames", "bmSize", "levels", "favicon", "locale", "hours", "dateStyle", "suggest", "hiddenWalls"];

// app.js saves wallIndex on every load (and font did, before 0.3.1), so neither says someone has set things up.
function isNewUser(store) {
  return ![...SETTINGS, "addedWalls", "welcomed"].some((k) => k !== "font" && store[k] != null);
}
const FIRST_RUN = typeof document !== "undefined" && isNewUser(localStorage);
// The starting look changed in 1.0.7. Whoever had the old one keeps it: once, what they never picked is written down as theirs,
// so it follows them through sync and backups too. Only where config.js holds the new shipped look, not one of your own.
const OLD_LOOK = { layout: "corner", bmColour: "colour", motion: "drift parallax meteors fly" };
function keepOldLook(store, config) {
  if (config.layout !== "wake" || config.bmColour !== "mono" || config.motion.join(" ") !== "drift haze parallax meteors fly") return [];
  const kept = Object.keys(OLD_LOOK).filter((k) => store[k] == null);
  kept.forEach((k) => (store[k] = OLD_LOOK[k]));
  return kept;
}
if (typeof document !== "undefined" && !localStorage.since) try {
  const kept = FIRST_RUN ? [] : keepOldLook(localStorage, CONFIG);
  // "layout?" waits for sync like a change made here, but gives way to one already picked on another computer (plan in sync.js).
  if (kept.length) localStorage.syncPending = JSON.stringify([...JSON.parse(localStorage.syncPending || "[]"), ...kept.map((k) => k + "?")]);
  localStorage.since = "1.0.7";
} catch { /* storage full or damaged: tried again on the next tab */ }
if (typeof document !== "undefined") document.documentElement.classList.add("boot"); // app.js takes it off after the first frames
if (FIRST_RUN) document.documentElement.classList.add("first"); // keeps the page hidden until the welcome is up (welcome.js)

const hostOf = (url) => new URL(url).hostname.replace(/^www\./, "");

// The parts of an address that name the site: "docs.google.com" → ["docs", "google"], "bbc.co.uk" → ["bbc"].
function siteParts(url) {
  const p = hostOf(url).split(".");
  if (p.length < 2 || /^\d+$/.test(p.at(-1))) return []; // localhost, or an IP address
  p.pop();
  if (p.length > 1 && /^(co|com|org|net|ac|gov|govt|edu)$/.test(p.at(-1))) p.pop();
  return p;
}
// Names to try in Simple Icons, best first: the part of the site ("youtubemusic"), then the site itself ("youtube").
// On these sites a part is its own thing, so it gets its own logo or none: Docs never gets Google's, someone.github.io never gets GitHub's.
const APART = /\.(google\.[a-z.]+|github\.io|gitlab\.io|wordpress\.com|tumblr\.com|substack\.com|vercel\.app|netlify\.app)$/;
function brandSlugs(url) {
  const p = siteParts(url), brand = p.pop(), sub = p.filter((s) => !/^(app|web|m|[a-z]{2})$/.test(s)).join("");
  if (!brand) return [];
  const own = sub === "mail" && brand === "google" ? "gmail" : brand + sub;
  return [...new Set([own, ...(APART.test(hostOf(url)) ? [] : [brand])])].map((s) => s.replace(/[^a-z0-9]/g, "")).filter(Boolean);
}

// --- Which picture is on. wallIndex holds the one after it, wallSlot the hour or day it was chosen in. ---
const slotOf = (every, now = new Date()) => {
  const h = Math.floor((now - now.getTimezoneOffset() * 6e4) / 36e5);
  return every === "hour" ? `h${h}` : every === "day" ? `d${Math.floor(h / 24)}` : "";
};
// A new tab moves on by one. "Keep" never does, and hour and day only do when a new one starts, so a picked picture sticks.
// kept: where the picture last shown is now (-1 if it's gone), since the list can change on another computer.
function nextWall(every, index, slot, now, len, kept = -1) {
  const next = Math.abs(Math.floor(+index)) || 0; // abs: a bad saved value can't go negative
  const same = every === "keep" || (now && slot === now);
  return same && kept >= 0 ? kept : (same && next ? next - 1 : next) % len;
}

// "Inbox (3) - you@gmail.com - Gmail" → "Gmail". Falls back to the host: www.github.com → "Github".
function tidyName(title, url) {
  const parts = (title || "").replace(/^\(\d+\)\s*/, "").split(/ [-|–—·] /).map((p) => p.trim());
  const fits = (p) => p.length >= 1 && p.length <= 18;
  // The part that names the site wins ("Facebook - log in or sign up"). mail.google.com → "google", so Gmail falls through.
  const brand = siteParts(url).at(-1) || hostOf(url);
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

if (typeof module !== "undefined") module.exports = { SETTINGS, isNewUser, keepOldLook, tidyName, pickTopSites, mergeSites, importMsg, brandSlugs, slotOf, nextWall };
