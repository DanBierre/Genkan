import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { isNewUser, tidyName, pickTopSites, mergeSites, importMsg } = createRequire(import.meta.url)("../firstrun.js");

test("isNewUser ignores the keys app.js writes on every load", () => {
  assert.equal(isNewUser({ wallIndex: "3" }), true);
  assert.equal(isNewUser({ wallIndex: "3", font: "Shippori Mincho" }), true);
  assert.equal(isNewUser({ tint: "Dusk" }), false);
  assert.equal(isNewUser({ addedWalls: "[]" }), false);
  assert.equal(isNewUser({ welcomed: "1" }), false);
});
test("tidyName", () => {
  assert.equal(tidyName("Inbox (3) - you@gmail.com - Gmail", "https://mail.google.com/mail/u/0/"), "Gmail");
  assert.equal(tidyName("(2) YouTube", "https://www.youtube.com/"), "YouTube");
  assert.equal(tidyName("Some video - YouTube", "https://www.youtube.com/watch?v=x"), "YouTube");
  assert.equal(tidyName("Reddit - The heart of the internet", "https://www.reddit.com/"), "Reddit");
  assert.equal(tidyName("GitHub", "https://github.com/"), "GitHub");
  assert.equal(tidyName("", "https://www.github.com/"), "Github");
  assert.equal(tidyName("A very long page title with no separators", "https://jisho.org/"), "Jisho");
  assert.equal(tidyName("Docs | Stuff — Thing", "https://example.com/"), "Thing");
});
test("tidyName prefers the part that names the site over a tagline", () => {
  assert.equal(tidyName("Facebook - log in or sign up", "https://www.facebook.com/"), "Facebook");
  assert.equal(tidyName("Chess.com - Play Chess Online - Free Games", "https://www.chess.com/"), "Chess.com");
  assert.equal(tidyName("Reddit - Dive into anything", "https://www.reddit.com/"), "Reddit");
});
test("pickTopSites", () => {
  const list = [
    { url: "https://www.youtube.com/", title: "YouTube" },
    { url: "chrome://settings", title: "Settings" },
    { url: "https://youtube.com/feed", title: "YouTube" },
    { url: "file:///C:/x.html", title: "x" },
    ...Array.from({ length: 10 }, (_, i) => ({ url: `https://s${i}.com/`, title: `S${i}` })),
  ];
  const out = pickTopSites(list);
  assert.equal(out.length, 8);
  assert.deepEqual(out[0], { name: "YouTube", url: "https://www.youtube.com/" });
  assert.equal(out[1].url, "https://s0.com/");
  assert.deepEqual(pickTopSites([]), []);
});
test("mergeSites skips hosts already there", () => {
  const have = [{ name: "YouTube", url: "https://youtube.com/" }];
  const r = mergeSites(have, [{ name: "YouTube", url: "https://www.youtube.com/" }, { name: "Jisho", url: "https://jisho.org/" }]);
  assert.equal(r.added, 1); assert.equal(r.skipped, 1);
  assert.deepEqual(r.list.map((b) => b.name), ["YouTube", "Jisho"]);
  assert.equal(have.length, 1); // doesn't change the list it was given
});
test("importMsg", () => {
  assert.equal(importMsg(5, 3), "Added 5 sites. 3 were already here.");
  assert.equal(importMsg(1, 1), "Added 1 site. 1 was already here.");
  assert.equal(importMsg(4, 0), "Added 4 sites.");
  assert.equal(importMsg(0, 6), "Nothing new, they're all here already.");
});
