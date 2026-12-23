import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { SYNCED, plan, split, join, bothLists } = createRequire(import.meta.url)("../sync.js");

test("SYNCED skips this computer's own bits and adds welcomed", () => {
  assert.ok(SYNCED.includes("tint") && SYNCED.includes("bookmarks") && SYNCED.includes("welcomed"));
  for (const k of ["favicon", "addedWalls", "wallIndex", "syncPending"]) assert.ok(!SYNCED.includes(k), k);
});
test("empty sync: this computer seeds it with what it has", () => {
  const p = plan({ tint: "Dusk", layout: "rail", favicon: "data:x", font: null }, {}, []);
  assert.deepEqual(p.send.sort(), ["layout", "tint"]);
  assert.deepEqual(p.take, {});
});
test("sync wins for keys not changed here", () => {
  const p = plan({ tint: "Dusk", layout: "rail" }, { tint: "Ink", bmSize: "big" }, []);
  assert.deepEqual(p.take, { tint: "Ink", layout: null, bmSize: "big" });
  assert.deepEqual(p.send, []);
});
test("keys changed here and not sent yet go up, even a removed one", () => {
  const p = plan({ tint: "Dusk", layout: null }, { tint: "Ink", layout: "rail", words: "{}" }, ["tint", "layout"]);
  assert.deepEqual(p.send.sort(), ["layout", "tint"]);
  assert.deepEqual(p.take, { words: "{}" });
});
test("same on both sides: nothing to do", () => {
  const p = plan({ tint: "Dusk" }, { tint: "Dusk" }, []);
  assert.deepEqual(p, { send: [], take: {} });
});
test("a kept old look goes up only if sync has none", () => {
  assert.deepEqual(plan({ layout: "corner" }, { welcomed: "1" }, ["layout?"]), { send: ["layout"], take: { welcomed: "1" } });
  assert.deepEqual(plan({ layout: "corner" }, { layout: "rail" }, ["layout?"]), { send: [], take: { layout: "rail" } });
});

test("keys outside SYNCED are left alone", () => {
  const p = plan({ favicon: "a" }, { tint: "Ink", favicon: "b", addedWalls: "[1]" }, []);
  assert.deepEqual(p.take, { tint: "Ink" });
});
test("first time on sync: keys sync lacks go up instead of being wiped here", () => {
  const p = plan({ tint: "Dusk", layout: "rail", bmSize: "big" }, { tint: "Ink", welcomed: "1" }, [], false);
  assert.deepEqual(p.send.sort(), ["bmSize", "layout"]);
  assert.deepEqual(p.take, { tint: "Ink", welcomed: "1" });
});
test("half-arrived keys are neither taken nor wiped", () => {
  const p = plan({ tint: "Dusk", bookmarks: "[1]" }, { tint: "Ink" }, [], true, ["bookmarks"]);
  assert.deepEqual(p, { send: [], take: { tint: "Ink" } });
  assert.deepEqual(plan({ bookmarks: "[1]" }, {}, [], true, ["bookmarks"]), { send: [], take: {} }); // not "empty sync" either
});
test("long values go up in pieces under 8 KB and come back whole", () => {
  const big = JSON.stringify(Array.from({ length: 400 }, (_, i) => ({ name: `サイト "${i}"`, url: `https://example.com/${i}` })));
  const items = split("bookmarks", big, "a1");
  assert.ok(Object.keys(items).length > 2);
  for (const [k, v] of Object.entries(items)) assert.ok(Buffer.byteLength(JSON.stringify(v)) + k.length < 8192, k);
  assert.deepEqual(join({ ...items, tint: "Ink" }), { vals: { bookmarks: big, tint: "Ink" }, broken: [] });
  assert.deepEqual(split("tint", "Ink"), { tint: "Ink" });
});
test("missing or mixed-up pieces mark the key broken", () => {
  const items = split("icons", "x".repeat(4000), "a1");
  const { ["icons~1"]: _, ...missing } = items;
  assert.deepEqual(join(missing), { vals: {}, broken: ["icons"] });
  assert.deepEqual(join({ ...items, "icons~1": "zz:" + "y".repeat(1500) }).broken, ["icons"]);
});
test("joining sync keeps both bookmark lists", () => {
  const b = (n) => ({ name: n, url: `https://${n}.com/` }), j = JSON.stringify;
  const set = (l, icons) => ({ bookmarks: j(l), icons: icons && j(icons) });
  const got = bothLists(set([b("a"), b("b")], { "https://a.com/": "A" }), set([b("b"), b("c")], { "https://b.com/": "old", "https://c.com/": "C" }));
  assert.deepEqual(JSON.parse(got.bookmarks).map((x) => x.name), ["a", "b", "c"]);
  assert.deepEqual(JSON.parse(got.icons), { "https://a.com/": "A", "https://c.com/": "C" }); // only the extra one's icon comes along
  assert.equal("icons" in bothLists(set([b("a")]), set([b("c")])), false);
  assert.equal(bothLists(set([b("a")]), set([b("a")])), null);
  assert.equal(bothLists({ bookmarks: "junk" }, set([b("a")])), null);
});
