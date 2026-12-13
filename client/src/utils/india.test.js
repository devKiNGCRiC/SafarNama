import test from "node:test";
import assert from "node:assert/strict";
import { groupByState, stateOf } from "./states.js";
import { rituOn } from "./ritu.js";

const STATES = ["Arunachal Pradesh", "Assam", "Jammu and Kashmir", "Goa", "Odisha"];

test("finds the state in an address, whatever comes after it", () => {
  assert.equal(stateOf("Lower Subansiri, Arunachal Pradesh, India 791120", STATES), "Arunachal Pradesh");
  assert.equal(stateOf("Srinagar, Jammu & Kashmir", STATES), "Jammu and Kashmir");
  assert.equal(stateOf("Puri, Orissa", STATES), "Odisha");
});
test("does not find a state inside another word, or in nothing", () => {
  assert.equal(stateOf("Goalpara", STATES), null);
  assert.equal(stateOf(undefined, STATES), null);
});
test("groups places, busiest state first, and skips unknown ones", () => {
  const g = groupByState([{ address: "Goa" }, { address: "Jorhat, Assam" }, { address: "Golaghat, Assam" }, { address: "Nowhere" }], STATES);
  assert.deepEqual(g.map((x) => [x.name, x.places.length]), [["Assam", 2], ["Goa", 1]]);
});
test("the season follows the date, also across new year", () => {
  assert.equal(rituOn(new Date(2026, 11, 13)).name, "Hemant");
  assert.equal(rituOn(new Date(2027, 0, 5)).name, "Hemant");
  assert.equal(rituOn(new Date(2027, 0, 20)).name, "Shishir");
  assert.equal(rituOn(new Date(2026, 6, 20)).name, "Varsha");
});
