import test from "node:test";
import assert from "node:assert/strict";
import { kmBetween, kmFrom, START_CITIES } from "./distance.js";

test("Delhi to Mumbai is about 1,150 km in a straight line", () => {
  const km = kmBetween(START_CITIES.Delhi, START_CITIES.Mumbai);
  assert.ok(km > 1130 && km < 1170, String(km));
});

test("a place is 0 km from itself", () => {
  assert.equal(kmBetween(START_CITIES.Kochi, START_CITIES.Kochi), 0);
});

test("no distance for a place without coordinates or an unknown city", () => {
  assert.equal(kmFrom("Delhi", {}), null);
  assert.equal(kmFrom("Delhi", { location: { coordinates: [] } }), null);
  assert.equal(kmFrom("Atlantis", { location: { coordinates: [77, 28] } }), null);
});
