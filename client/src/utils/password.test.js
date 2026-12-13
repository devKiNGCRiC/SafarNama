import test from "node:test";
import assert from "node:assert/strict";
import { passwordProblem } from "./password.js";

test("a password that meets every rule has no problem", () => {
  assert.equal(passwordProblem("Mountain1!"), null);
});

test("the first missing rule is named", () => {
  assert.match(passwordProblem("Ab1!"), /8 characters/);
  assert.match(passwordProblem("MOUNTAIN1!"), /lowercase/);
  assert.match(passwordProblem("mountain1!"), /uppercase/);
  assert.match(passwordProblem("Mountains!"), /number/);
  assert.match(passwordProblem("Mountain12"), /symbol/);
});
