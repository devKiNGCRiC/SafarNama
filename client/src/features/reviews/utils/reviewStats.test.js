import { test } from "node:test";
import assert from "node:assert/strict";
import { findMine, reviewStats } from "./reviewStats.js";

test("reviewStats averages real ratings and words the count", () => {
  assert.deepEqual(reviewStats([]), { count: 0, average: null, label: "No reviews yet" });
  assert.deepEqual(reviewStats([{ rating: 4 }]), { count: 1, average: "4.0", label: "1 review" });
  assert.deepEqual(reviewStats([{ rating: 5 }, { rating: 4 }, { rating: 4 }]), { count: 3, average: "4.3", label: "3 reviews" });
});

test("findMine matches by account id only", () => {
  const reviews = [{ _id: 1, username: "raj" }, { _id: 2, user: "abc" }];
  assert.equal(findMine(reviews, "abc")._id, 2);
  assert.equal(findMine(reviews, "zzz"), null);
  assert.equal(findMine(reviews, ""), null);
  assert.equal(findMine(reviews, undefined), null);
});
