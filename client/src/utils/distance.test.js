import test from "node:test";
import assert from "node:assert/strict";
import { driveDays, driveTime, kmBetween, kmFrom, START_CITIES, tripFrom } from "./distance.js";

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

test("a trip is by road when the road is known, otherwise through the air", () => {
  const agra = { location: { coordinates: [78.0421, 27.1751] }, road: { gapKm: 0, from: { Delhi: { km: 208, minutes: 215 } } } };
  assert.deepEqual(tripFrom("Delhi", agra), { km: 208, minutes: 215, byRoad: true, gapKm: 0 });
  const air = tripFrom("Mumbai", agra);
  assert.equal(air.byRoad, false);
  assert.equal(air.minutes, null);
  assert.ok(air.km > 900);
  assert.equal(tripFrom("Delhi", {}), null);
});

test("driving times are rounded to what an estimate can promise", () => {
  assert.equal(driveTime(3), "5 min");
  assert.equal(driveTime(48), "50 min");
  assert.equal(driveTime(58), "1 h");
  assert.equal(driveTime(215), "3½ h");
  assert.equal(driveTime(238), "4 h");
  assert.equal(driveTime(1218), "20 h");
});

test("long drives are counted in days", () => {
  assert.equal(driveDays(9 * 60), null);
  assert.equal(driveDays(20.3 * 60), 3);
});
