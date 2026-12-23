import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { undoHistory, undoable } = createRequire(import.meta.url)("../undo.js");

test("every delete is its own step, newest first", () => {
  const u = undoHistory(["bookmarks"]);
  for (const was of ["abc", "bc", "c"]) { u.next(); u.remember("bookmarks", was); }
  assert.deepEqual([u.pop(), u.pop(), u.pop(), u.pop()].map((s) => s?.was.bookmarks), ["c", "bc", "abc", undefined]);
});
test("one step keeps the oldest value of each key, and ignores other keys", () => {
  const u = undoHistory(["levels", "font"]);
  u.remember("levels", null);
  u.remember("levels", "50");
  u.remember("font", "Inter");
  u.remember("syncPending", "[]");
  assert.deepEqual(u.steps.map((s) => s.was), [{ levels: null, font: "Inter" }]);
});
test("a change after an undo doesn't merge into the older step", () => {
  const u = undoHistory(["tint"]);
  u.remember("tint", "None");
  u.next();
  u.remember("tint", "Ink");
  u.pop();
  u.remember("tint", "Dusk");
  assert.equal(u.steps.length, 2);
});
test("only the last 50 steps are kept", () => {
  const u = undoHistory(["tint"]);
  for (let i = 0; i < 60; i++) { u.next(); u.remember("tint", String(i)); }
  assert.equal(u.steps.length, 50);
  assert.equal(u.steps[0].was.tint, "10");
});
test("a logo arriving by itself doesn't block the undo", () => {
  const u = undoHistory(["bookmarks"]);
  u.remember("bookmarks", "[]", "[a]");
  u.amend("bookmarks", "[a]", "[a+logo]");
  assert.deepEqual(undoable(u.steps[0], () => "[a+logo]"), ["bookmarks"]);
  u.amend("bookmarks", "[from another tab]", "[x]"); // not this step's value, so it's left as it was
  assert.equal(u.steps[0].now.bookmarks, "[a+logo]");
});
test("a setting changed elsewhere since is left alone", () => {
  const u = undoHistory(["bookmarks", "tint"]);
  u.remember("bookmarks", "[a,b]", "[a]", { tab: "Bookmarks" });
  u.remember("tint", "None", "Moon");
  u.remember("tint", "Moon", "Ink");
  const step = u.pop(), here = { bookmarks: "[a,new]", tint: "Ink" };
  assert.equal(step.tab, "Bookmarks");
  assert.deepEqual(undoable(step, (k) => here[k]), ["tint"]); // the other tab's "new" isn't wiped
  assert.deepEqual(undoable({ was: { tint: "x" } }, () => "y"), []); // a step saved by an older version
});
