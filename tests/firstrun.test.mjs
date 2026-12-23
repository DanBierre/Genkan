import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { isNewUser, keepOldLook, tidyName, pickTopSites, mergeSites, importMsg, brandSlugs, slotOf, nextWall } = createRequire(import.meta.url)("../firstrun.js");

test("isNewUser ignores the keys app.js writes on every load", () => {
  assert.equal(isNewUser({ wallIndex: "3" }), true);
  assert.equal(isNewUser({ wallIndex: "3", font: "Shippori Mincho" }), true);
  assert.equal(isNewUser({ tint: "Dusk" }), false);
  assert.equal(isNewUser({ addedWalls: "[]" }), false);
  assert.equal(isNewUser({ welcomed: "1" }), false);
});
test("keepOldLook writes the old look down, only where nothing was picked and config.js is the shipped one", () => {
  const shipped = { layout: "wake", bmColour: "mono", motion: ["drift", "haze", "parallax", "meteors", "fly"] }, s = { layout: "rail" };
  assert.deepEqual(keepOldLook(s, shipped), ["bmColour", "motion"]);
  assert.deepEqual(s, { layout: "rail", bmColour: "colour", motion: "drift parallax meteors fly" });
  assert.deepEqual(keepOldLook({}, { ...shipped, motion: ["drift"] }), []);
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

test("tidyName on .co.nz sites", () => {
  assert.equal(tidyName("Contact - Kiwibank", "https://www.kiwibank.co.nz/contact"), "Kiwibank");
});

test("brandSlugs: the part of the site first, then the site, but never Google's logo on Docs", () => {
  const slug = (h) => brandSlugs(`https://${h}/`).join();
  assert.deepEqual(["www.youtube.com", "music.youtube.com", "docs.google.com", "mail.google.com", "app.slack.com", "en.wikipedia.org", "www.bbc.co.uk", "trademe.co.nz"].map(slug),
    ["youtube", "youtubemusic,youtube", "googledocs", "gmail", "slack", "wikipedia", "bbc", "trademe"]);
  assert.deepEqual(["open.spotify.com", "old.reddit.com", "someone.github.io"].map(slug), ["spotifyopen,spotify", "redditold,reddit", "githubsomeone"]);
  assert.deepEqual(["http://localhost:3000/", "http://192.168.1.1/"].map(brandSlugs), [[], []]);
});

test("nextWall: which picture a new tab shows", () => {
  const at = (every, index, slot, now) => nextWall(every, index, slot, now, 8);
  assert.equal(at("tab", undefined, null, ""), 0);
  assert.equal(at("tab", "3", null, ""), 3); // moves on every tab
  assert.equal(at("tab", "8", null, ""), 0);
  assert.equal(at("keep", "3", null, ""), 2); // stays
  assert.equal(at("day", "5", "d1", "d1"), 4); // the one picked today stays today
  assert.equal(at("day", "5", "d1", "d2"), 5); // and moves on tomorrow
  assert.equal(at("tab", "-2", null, ""), 2);
  assert.equal(at("tab", "junk", null, ""), 0);
  assert.equal(nextWall("keep", "6", null, "", 7, 4), 4); // one before it was hidden on another computer: same picture
  assert.equal(nextWall("tab", "6", null, "", 7, 4), 6);
});

test("slotOf changes on the hour and at local midnight", () => {
  const d = (h, m, day = 5) => new Date(2026, 11, day, h, m);
  assert.equal(slotOf("tab"), "");
  assert.equal(slotOf("hour", d(9, 0)), slotOf("hour", d(9, 59)));
  assert.notEqual(slotOf("hour", d(9, 59)), slotOf("hour", d(10, 0)));
  assert.equal(slotOf("day", d(0, 1)), slotOf("day", d(23, 59)));
  assert.notEqual(slotOf("day", d(23, 59)), slotOf("day", d(0, 0, 6)));
});
