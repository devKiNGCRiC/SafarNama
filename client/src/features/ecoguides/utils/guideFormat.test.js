import { test } from "node:test";
import assert from "node:assert/strict";
import { categoryLabel, formatDay, readTimeText, parseArticle, tagsToInput } from "./guideFormat.js";

test("categoryLabel knows the three categories and falls back safely", () => {
  assert.equal(categoryLabel("SUSTAINABLE_TIPS"), "Sustainable tips");
  assert.equal(categoryLabel("BEST_PRACTICES"), "Best practices");
  assert.equal(categoryLabel("LOCAL_GUIDE"), "Local guides");
  assert.equal(categoryLabel("WHATEVER"), "Guide");
  assert.equal(categoryLabel(undefined), "Guide");
});

test("readTimeText is never zero or NaN", () => {
  assert.equal(readTimeText(3), "3 min read");
  assert.equal(readTimeText(0), "1 min read");
  assert.equal(readTimeText(undefined), "1 min read");
});

test("parseArticle finds headings, lists and paragraphs, and leaves HTML as plain text", () => {
  assert.deepEqual(parseArticle("Intro line\nsecond line\n\n## Pack\n- Bottle\n- Bag\nAfter <b>x</b>\n\n## Go\r\n- One"), [
    { type: "p", text: "Intro line\nsecond line" },
    { type: "h", text: "Pack", id: "part-1" },
    { type: "ul", items: ["Bottle", "Bag"] },
    { type: "p", text: "After <b>x</b>" },
    { type: "h", text: "Go", id: "part-2" },
    { type: "ul", items: ["One"] },
  ]);
  assert.deepEqual(parseArticle(undefined), []);
  assert.deepEqual(parseArticle("-no space, so not a list"), [{ type: "p", text: "-no space, so not a list" }]);
});

test("tagsToInput joins tags for the edit form", () => {
  assert.equal(tagsToInput(["a", "b"]), "a, b");
  assert.equal(tagsToInput(undefined), "");
});

test("formatDay formats a valid date and hides invalid ones", () => {
  assert.equal(formatDay("2026-10-12T10:00:00Z", "UTC"), "12 Oct 2026");
  assert.equal(formatDay("nope"), "");
});
