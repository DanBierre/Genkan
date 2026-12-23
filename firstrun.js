// Runs before app.js: works out "new user?" before app.js saves anything, and holds the top-sites helpers.
// Every key the settings menu saves, backs up and resets.
const SETTINGS = ["font", "fonts", "layout", "tint", "motion", "change", "load", "words", "icons", "bookmarks", "night", "bmColour", "bmNames", "bmSize", "levels", "favicon", "locale", "hours", "dateStyle", "suggest", "hiddenWalls"];

// app.js saves wallIndex on every load (and font did, before 0.3.1), so neither says someone has set things up.
function isNewUser(store) {
  return ![...SETTINGS, "addedWalls", "welcomed"].some((k) => k !== "font" && store[k] != null);
}
const FIRST_RUN = typeof document !== "undefined" && isNewUser(localStorage);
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
// The logo's name in Simple Icons. A part of a bigger site has its own ("googledocs", "youtubemusic") or none,
// so Docs never gets the Google logo, and someone.github.io never gets GitHub's.
function brandSlug(url) {
  const p = siteParts(url), brand = p.pop() || "", sub = p.filter((s) => !/^(app|web|m|[a-z]{2})$/.test(s)).join("");
  return (sub === "mail" && brand === "google" ? "gmail" : brand + sub).replace(/[^a-z0-9]/g, "");
}

// --- Which picture is on. wallIndex holds the one after it, wallSlot the hour or day it was chosen in. ---
const slotOf = (every, now = new Date()) => {
  const h = Math.floor((now - now.getTimezoneOffset() * 6e4) / 36e5);
  return every === "hour" ? `h${h}` : every === "day" ? `d${Math.floor(h / 24)}` : "";
};
// A new tab moves on by one. "Keep" never does, and hour and day only do when a new one starts, so a picked picture sticks.
function nextWall(every, index, slot, now, len) {
  const next = Math.abs(Math.floor(+index)) || 0; // abs: a bad saved value can't go negative
  const same = every === "keep" || (now && slot === now);
  return (same && next ? next - 1 : next) % len;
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

if (typeof module !== "undefined") module.exports = { SETTINGS, isNewUser, tidyName, pickTopSites, mergeSites, importMsg, brandSlug, slotOf, nextWall };
