import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { connectTestDb, clearTestDb, disconnectTestDb } from "./helpers/db.js";
import { buildApp } from "./helpers/app.js";
import { createNewsletterRouter } from "../Routes/newsletterRoutes.js";
import Subscriber from "../Models/subscriberModel.js";

let app;
before(async () => {
  await connectTestDb();
  await Subscriber.init();
  app = buildApp("/api/v1/newsletter", createNewsletterRouter({ limit: { windowMs: 60_000, max: 1000 } }));
});
after(disconnectTestDb);
beforeEach(clearTestDb);

const subscribe = (email) => request(app).post("/api/v1/newsletter").send({ email });

test("a new address is saved (lower-cased and trimmed)", async () => {
  const res = await subscribe("  Asha@Example.COM ");
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  const saved = await Subscriber.find();
  assert.deepEqual(saved.map((s) => s.email), ["asha@example.com"]);
});

test("subscribing again is harmless and reports it", async () => {
  await subscribe("a@b.co");
  const again = await subscribe("A@B.co");
  assert.equal(again.status, 200);
  assert.match(again.body.message, /already/i);
  assert.equal(await Subscriber.countDocuments(), 1);
});

test("invalid or missing emails are rejected", async () => {
  for (const bad of ["", "nope", "a@b", "a b@c.de", 123, null, { $gt: "" }, "x".repeat(260) + "@a.bc"]) {
    const res = await subscribe(bad);
    assert.equal(res.status, 400, JSON.stringify(bad));
  }
  assert.equal(await Subscriber.countDocuments(), 0);
});

test("signups are rate limited per visitor", async () => {
  const limited = buildApp("/n", createNewsletterRouter({ limit: { windowMs: 60_000, max: 2 } }));
  const post = (email) => request(limited).post("/n").send({ email });
  assert.equal((await post("a@b.co")).status, 201);
  assert.equal((await post("c@d.co")).status, 201);
  assert.equal((await post("e@f.co")).status, 429);
});

const unsubscribe = (email) => request(app).post("/api/v1/newsletter/unsubscribe").send({ email });

test("unsubscribing removes the address, whatever its capitals, and leaves others alone", async () => {
  await subscribe("asha@example.com");
  await subscribe("ravi@example.com");
  const res = await unsubscribe(" Asha@Example.com ");
  assert.equal(res.status, 200);
  assert.deepEqual((await Subscriber.find()).map((s) => s.email), ["ravi@example.com"]);
  assert.equal((await subscribe("asha@example.com")).status, 201); // and may come back
});

test("the answer is the same for an address that was never subscribed", async () => {
  await subscribe("a@b.co");
  const known = await unsubscribe("a@b.co");
  const unknown = await unsubscribe("a@b.co");
  assert.deepEqual([unknown.status, unknown.body], [known.status, known.body]);
});

test("unsubscribing refuses anything that is not an email", async () => {
  await subscribe("a@b.co");
  for (const bad of ["", "nope", null, { $gt: "" }]) assert.equal((await unsubscribe(bad)).status, 400);
  assert.equal(await Subscriber.countDocuments(), 1);
});

test("someone who used up their sign-ups can still unsubscribe", async () => {
  const limited = buildApp("/n", createNewsletterRouter({ limit: { windowMs: 60_000, max: 1 } }));
  assert.equal((await request(limited).post("/n").send({ email: "a@b.co" })).status, 201);
  assert.equal((await request(limited).post("/n").send({ email: "c@d.co" })).status, 429);
  assert.equal((await request(limited).post("/n/unsubscribe").send({ email: "a@b.co" })).status, 200);
});
