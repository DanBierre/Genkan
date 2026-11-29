// Settings sync: localStorage stays the fast copy the page reads at boot, and the SYNCED keys are mirrored
// to chrome.storage.sync, so they follow you to any computer signed in to Chrome. Pictures, the tab icon and
// which picture is next stay on this computer. A change made here waits in "syncPending" until it's sent.
const SYNCED = [...(typeof SETTINGS !== "undefined" ? SETTINGS : require("./firstrun.js").SETTINGS).filter((k) => k !== "favicon"), "welcomed"];

// On load: which keys to send up, and which to take from sync (null = remove here).
// Empty sync: this computer seeds it. Otherwise sync wins, except for keys changed here and not sent yet.
function plan(local, remote, pending) {
  const val = (o, k) => o[k] ?? null;
  if (!SYNCED.some((k) => val(remote, k) != null)) return { send: SYNCED.filter((k) => val(local, k) != null), take: {} };
  const send = [], take = {};
  for (const k of SYNCED) {
    if (val(local, k) === val(remote, k)) continue;
    if (pending.includes(k)) send.push(k);
    else take[k] = val(remote, k);
  }
  return { send, take };
}

const syncReady = typeof document === "undefined" || !globalThis.chrome?.storage?.sync ? Promise.resolve(false) : (() => {
  const area = chrome.storage.sync;
  const pending = () => { try { const v = JSON.parse(localStorage.syncPending); return Array.isArray(v) ? v : []; } catch { return []; } };
  const setPending = (l) => { try { l.length ? (localStorage.syncPending = JSON.stringify(l)) : localStorage.removeItem("syncPending"); } catch { /* full: sent next time */ } };
  const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : (localStorage[k] = v); return true; } catch { return false; } };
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
    const keys = pending();
    if (!keys.length) return;
    const vals = Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)]));
    const put = Object.fromEntries(keys.filter((k) => vals[k] != null).map((k) => [k, vals[k]]));
    const drop = keys.filter((k) => vals[k] == null), sent = [];
    try { if (drop.length) await area.remove(drop); sent.push(...drop); } catch { /* tried again next time */ }
    try { if (Object.keys(put).length) await area.set(put); sent.push(...Object.keys(put)); }
    catch { // one key over sync's 8 KB limit fails the lot: send them one by one, and a too-big one just stays on this computer
      for (const [k, v] of Object.entries(put)) try { await area.set({ [k]: v }); sent.push(k); } catch { /* stays pending */ }
    }
    // A key changed again while this was sending stays pending for the next go.
    setPending(pending().filter((k) => !(sent.includes(k) && localStorage.getItem(k) === vals[k])));
  }
  save.after = later;
  document.addEventListener("visibilitychange", () => document.hidden && flush());

  // Changed on another computer: take it, then reload this tab when it's safe (see refreshSoon in menu.js).
  chrome.storage.onChanged.addListener((ch, where) => {
    if (where !== "sync") return;
    const p = pending();
    const moved = Object.entries(ch).filter(([k, c]) => SYNCED.includes(k) && !p.includes(k)
      && localStorage.getItem(k) !== (c.newValue ?? null) && write(k, c.newValue));
    if (moved.length) refreshSoon();
  });

  // True when this tab is about to reload with settings from sync (the welcome then waits).
  return area.get(SYNCED).then((remote) => {
    const local = Object.fromEntries(SYNCED.map((k) => [k, localStorage.getItem(k)]));
    const { send, take } = plan(local, remote, pending());
    send.forEach(later);
    if (send.length) flush();
    const took = Object.entries(take).filter(([k, v]) => write(k, v)).length;
    if (!took || sessionStorage.syncReload) return void sessionStorage.removeItem("syncReload"); // never reload twice in a row
    sessionStorage.syncReload = "1";
    location.reload();
    return true;
  }).catch(() => false);
})();

if (typeof module !== "undefined") module.exports = { SYNCED, plan };
