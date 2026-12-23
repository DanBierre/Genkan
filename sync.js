// Settings sync: localStorage stays the fast copy the page reads at boot, and the SYNCED keys are mirrored
// to chrome.storage.sync, so they follow you to any computer signed in to Chrome. Pictures, the tab icon and
// which picture is next stay on this computer. A change made here waits in "syncPending" until it's sent.
const SYNCED = [...(typeof SETTINGS !== "undefined" ? SETTINGS : require("./firstrun.js").SETTINGS).filter((k) => k !== "favicon"), "welcomed"];

// Sync caps one item at 8 KB, and a quote or a Japanese letter can take 2–3 bytes, so long values go up in pieces:
// k holds "\u0001<count>:<id>", and k~0, k~1… hold "<id>:<piece>". The id ties the pieces to one save,
// so half an update from another computer never gets mixed with the last one.
const PART = 1500;
function split(k, v, id = Date.now().toString(36)) {
  if (v.length <= PART) return { [k]: v };
  const out = {}, n = Math.ceil(v.length / PART);
  for (let i = 0; i < n; i++) out[`${k}~${i}`] = `${id}:${v.slice(i * PART, (i + 1) * PART)}`;
  out[k] = `\u0001${n}:${id}`;
  return out;
}
// Puts the pieces back together. A value whose pieces haven't all arrived yet goes in broken, not vals.
function join(all) {
  const vals = {}, broken = [];
  for (const k of SYNCED) {
    const v = all[k];
    if (typeof v !== "string" || !v.startsWith("\u0001")) { if (v != null) vals[k] = v; continue; }
    const [n, id] = v.slice(1).split(":"), parts = [];
    for (let i = 0; i < +n; i++) {
      const p = all[`${k}~${i}`];
      if (typeof p !== "string" || !p.startsWith(id + ":")) break;
      parts.push(p.slice(id.length + 1));
    }
    parts.length === +n ? (vals[k] = parts.join("")) : broken.push(k);
  }
  return { vals, broken };
}

// On load: which keys to send up, and which to take from sync (null = remove here).
// Empty sync: this computer seeds it. Otherwise sync wins, except for keys changed here and not sent yet.
// First time this computer meets sync (seen false), a key sync doesn't have yet is sent, not removed here,
// so joining late adds to your setup instead of wiping it. Broken keys wait until all their pieces arrive.
function plan(local, remote, pending, seen = true, broken = []) {
  const val = (o, k) => o[k] ?? null;
  if (!SYNCED.some((k) => val(remote, k) != null || broken.includes(k))) return { send: SYNCED.filter((k) => val(local, k) != null), take: {} };
  const send = [], take = {};
  for (const k of SYNCED) {
    if (val(local, k) === val(remote, k)) continue;
    if (pending.includes(k) || ((!seen || pending.includes(k + "?")) && val(remote, k) == null && !broken.includes(k))) send.push(k);
    else if (!broken.includes(k)) take[k] = val(remote, k);
  }
  return { send, take };
}

// A computer joining sync with bookmarks of its own: keep both lists, the synced ones first, and bring the icons
// picked for the extra ones. Gives the settings that end up different from sync's, or null when there's nothing to add.
function bothLists(theirs, ours) {
  try {
    const list = JSON.parse(theirs.bookmarks), have = new Set(list.map((b) => b.url)), extra = JSON.parse(ours.bookmarks).filter((b) => b && !have.has(b.url));
    if (!extra.length) return null;
    const mine = JSON.parse(ours.icons || "{}"), icons = extra.filter((b) => mine[b.url]).map((b) => [b.url, mine[b.url]]);
    return { bookmarks: JSON.stringify([...list, ...extra]), ...(icons.length && { icons: JSON.stringify({ ...JSON.parse(theirs.icons || "{}"), ...Object.fromEntries(icons) }) }) };
  } catch { return null; }
}

const syncReady = typeof document === "undefined" || !globalThis.chrome?.storage?.sync ? Promise.resolve(false) : (() => {
  const area = chrome.storage.sync;
  const pending = () => { try { const v = JSON.parse(localStorage.syncPending); return Array.isArray(v) ? v : []; } catch { return []; } };
  const setPending = (l) => { try { l.length ? (localStorage.syncPending = JSON.stringify(l)) : localStorage.removeItem("syncPending"); } catch { /* full: sent next time */ } };
  // Sync can change the search engine from another computer. Note the new address so the page can say so once.
  const engine = (w) => { try { return new URL(JSON.parse(w || "{}").searchUrl).hostname; } catch { return ""; } };
  const write = (k, v) => {
    try {
      const was = k === "words" && engine(localStorage.words), now = k === "words" && engine(v);
      v == null ? localStorage.removeItem(k) : (localStorage[k] = v);
      if (now && now !== was) localStorage.searchMoved = now;
      return true;
    } catch { return false; }
  };
  let timer;

  // Batched and a moment late, so a slider drag is one write, not fifty (sync allows about two a second).
  function later(k) {
    if (!SYNCED.includes(k)) return;
    const p = pending();
    if (!p.includes(k)) setPending([...p, k]);
    clearTimeout(timer);
    timer = setTimeout(flush, 1500);
  }
  async function flush() {
    clearTimeout(timer);
    const keys = pending().filter((k) => SYNCED.includes(k));
    if (!keys.length) return;
    const vals = Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)]));
    let all;
    try { all = await area.get(null); } catch { return; } // tried again next time
    const sent = [];
    let tooBig = false;
    for (const k of keys) {
      const put = vals[k] == null ? {} : split(k, vals[k]);
      const drop = [...(vals[k] == null ? [k] : []), ...Object.keys(all).filter((x) => x.startsWith(k + "~") && !(x in put))];
      try {
        if (Object.keys(put).length) await area.set(put);
        if (drop.length) await area.remove(drop);
        sent.push(k);
      } catch { tooBig ||= vals[k] != null; } // over sync's 100 KB in all: stays pending, and on this computer
    }
    if (tooBig) globalThis.warn?.("Some of your settings are too big for Chrome sync, so they're only on this computer for now.");
    // A key changed again while this was sending stays pending for the next go.
    setPending(pending().filter((k) => !(sent.includes(k) && localStorage.getItem(k) === vals[k])));
  }
  save.after = later;
  document.addEventListener("visibilitychange", () => document.hidden && flush());

  // Changed on another computer: take it, then reload this tab when it's safe (see refreshSoon in menu.js).
  chrome.storage.onChanged.addListener((ch, where) => {
    if (where !== "sync") return;
    const keys = [...new Set(Object.keys(ch).map((k) => k.split("~")[0]))].filter((k) => SYNCED.includes(k));
    if (keys.length) area.get(null).then((all) => {
      const { vals, broken } = join(all), p = pending();
      // Sync's first download can land after the page has opened, so this may be the moment of joining.
      const ours = { bookmarks: localStorage.getItem("bookmarks"), icons: localStorage.getItem("icons") };
      const both = !localStorage.syncSeen && !p.includes("bookmarks") && !broken.includes("bookmarks") && vals.bookmarks != null && ours.bookmarks != null
        && vals.bookmarks !== ours.bookmarks && bothLists(vals, ours);
      if (both) {
        write("syncSeen", "1");
        Object.assign(vals, both);
        keys.push(...Object.keys(both).filter((k) => !keys.includes(k)));
      }
      const moved = keys.filter((k) => !p.includes(k) && !broken.includes(k)
        && localStorage.getItem(k) !== (vals[k] ?? null) && write(k, vals[k]));
      if (both) Object.keys(both).forEach(later);
      if (moved.length) refreshSoon();
    }).catch(() => {});
  });

  // True when this tab is about to reload with settings from sync (the welcome then waits).
  return area.get(null).then((all) => {
    const { vals, broken } = join(all);
    const local = Object.fromEntries(SYNCED.map((k) => [k, localStorage.getItem(k)]));
    const { send, take } = plan(local, vals, pending(), !!localStorage.syncSeen, broken);
    setPending(pending().filter((k) => !k.endsWith("?"))); // settled by plan: sent below, or sync's own wins
    const both = !localStorage.syncSeen && take.bookmarks != null && local.bookmarks != null && bothLists(vals, local);
    if (both) { Object.assign(take, both); send.push(...Object.keys(both).filter((k) => !send.includes(k))); }
    // Not joined until sync has something to give: an empty one may just not have downloaded yet.
    if (Object.keys(vals).length && !broken.includes("bookmarks")) write("syncSeen", "1");
    const took = Object.entries(take).filter(([k, v]) => write(k, v)).length;
    send.forEach(later);
    if (send.length) flush();
    if (!took || sessionStorage.syncReload) return void sessionStorage.removeItem("syncReload"); // never reload twice in a row
    sessionStorage.syncReload = "1";
    location.reload();
    return true;
  }).catch(() => false);
})();

if (typeof module !== "undefined") module.exports = { SYNCED, plan, split, join, bothLists };
