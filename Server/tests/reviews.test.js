import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { connectTestDb, clearTestDb, disconnectTestDb } from "./helpers/db.js";
import { buildApp } from "./helpers/app.js";
import { createUser } from "./helpers/users.js";
import reviewRoutes from "../Routes/reviews.js";
import destinationRoutes from "../Routes/destinationRoute.js";
import Review from "../Models/ReviewModel.js";
import Tour from "../Models/TourModel.js";
import Destination from "../Models/destinationModel.js";

const BASE = "/api/v1/review";
const MISSING = "507f1f77bcf86cd799439011";
let app;

before(async () => {
  await connectTestDb();
  await Review.syncIndexes();
});
after(disconnectTestDb);
beforeEach(async () => {
  await clearTestDb();
  app = buildApp(BASE, reviewRoutes);
});

const makeTour = async () => (await Tour.collection.insertOne({ name: "Ziro Valley Trek" })).insertedId;
const makePlace = async () => (await Destination.collection.insertOne({ name: "Tawang" })).insertedId;
const post = (path, who, body = { rating: 5, reviewText: "Lovely" }) => request(app).post(`${BASE}${path}`).set(who.auth).send(body);

test("a destination can be reviewed, and the list carries the real average", async () => {
  const place = await makePlace();
  const [a, b] = [await createUser(), await createUser()];
  assert.equal((await post(`/destination/${place}`, a, { rating: 5, reviewText: " Great " })).status, 200);
  assert.equal((await post(`/destination/${place}`, b, { rating: 2, reviewText: "Crowded" })).status, 200);

  const res = await request(app).get(`${BASE}/destination/${place}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 2);
  assert.equal(res.body.averageRating, 3.5);
  const mine = res.body.data.find((r) => r.user === String(a.user._id));
  assert.equal(mine.reviewText, "Great");
  assert.equal(mine.username, a.user.username);
});

test("an unreviewed place has an empty list and no average", async () => {
  const res = await request(app).get(`${BASE}/destination/${await makePlace()}`);
  assert.deepEqual([res.body.count, res.body.averageRating, res.body.data], [0, 0, []]);
});

test("one review per person per destination, even when sent at the same moment", async () => {
  const place = await makePlace();
  const a = await createUser();
  const results = await Promise.all([1, 2, 3].map(() => post(`/destination/${place}`, a)));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409, 409]);
});

test("reviewing needs a login, a real destination, text, and 1 to 5 whole stars", async () => {
  const place = await makePlace();
  const a = await createUser();
  assert.equal((await request(app).post(`${BASE}/destination/${place}`).send({ rating: 5, reviewText: "x" })).status, 401);
  assert.equal((await post(`/destination/${MISSING}`, a)).status, 404);
  assert.equal((await post("/destination/nope", a)).status, 400);
  assert.equal((await post(`/destination/${place}`, a, { rating: 5, reviewText: "  " })).status, 400);
  assert.equal((await post(`/destination/${place}`, a, { rating: 5, reviewText: "x".repeat(2001) })).status, 400);
  for (const rating of [0, 6, 2.5, "abc", null]) {
    assert.equal((await post(`/destination/${place}`, a, { rating, reviewText: "x" })).status, 400, `rating ${rating}`);
  }
  // a tour id is not a destination id
  assert.equal((await post(`/destination/${await makeTour()}`, a)).status, 404);
  assert.equal(await Review.countDocuments(), 0);
});

test("only the author can edit a review, and only its text and stars change", async () => {
  const place = await makePlace();
  const [a, b, admin] = [await createUser(), await createUser(), await createUser({ role: "admin" })];
  const { _id } = (await post(`/destination/${place}`, a)).body.data;
  const edit = (who, body) => request(app).put(`${BASE}/${_id}`).set(who.auth).send(body);

  assert.equal((await edit(b, { rating: 1, reviewText: "Hacked" })).status, 403);
  assert.equal((await edit(admin, { rating: 1, reviewText: "Hacked" })).status, 403);
  assert.equal((await edit(a, { rating: 9, reviewText: "x" })).status, 400);

  const ok = await edit(a, { rating: 3, reviewText: "Changed my mind", username: "fake", user: String(b.user._id) });
  assert.equal(ok.status, 200);
  const saved = await Review.findById(_id);
  assert.deepEqual([saved.rating, saved.reviewText, saved.username, String(saved.user)], [3, "Changed my mind", a.user.username, String(a.user._id)]);
});

test("the author or an admin can delete a review; others cannot", async () => {
  const place = await makePlace();
  const [a, b, admin] = [await createUser(), await createUser(), await createUser({ role: "admin" })];
  const del = (id, who) => request(app).delete(`${BASE}/${id}`).set(who.auth);

  const first = (await post(`/destination/${place}`, a)).body.data._id;
  assert.equal((await del(first, b)).status, 403);
  assert.equal((await del(first, a)).status, 200);
  assert.equal((await del(first, a)).status, 404);

  const second = (await post(`/destination/${place}`, a)).body.data._id; // may review again
  assert.equal((await del(second, admin)).status, 200);
});

test("the homepage list names tours and destinations, including reviews saved before this change", async () => {
  const [tour, place] = [await makeTour(), await makePlace()];
  const a = await createUser();
  await post(`/destination/${place}`, a);
  await Review.collection.insertOne({ productId: tour, username: "old_timer", reviewText: "Nice", rating: 4, createdAt: new Date(0) });

  const res = await request(app).get(BASE);
  assert.deepEqual(res.body.data.map((r) => r.productId?.name), ["Tawang", "Ziro Valley Trek"]);
});

test("deleting a destination removes its reviews", async () => {
  const place = await makePlace();
  const [a, admin] = [await createUser(), await createUser({ role: "admin" })];
  assert.equal((await post(`/destination/${place}`, a)).status, 200);
  const places = buildApp("/d", destinationRoutes);
  assert.equal((await request(places).delete(`/d/${place}`).set(admin.auth)).status, 200);
  assert.equal(await Review.countDocuments(), 0);
});

test("a destination carries its real average and count as reviews come, change and go", async () => {
  const place = await makePlace();
  const [a, b] = [await createUser(), await createUser()];
  const stats = async () => {
    const d = await Destination.findById(place).lean();
    return [d.reviewAverage, d.reviewCount];
  };
  const first = (await post(`/destination/${place}`, a, { rating: 5, reviewText: "x" })).body.data._id;
  const second = (await post(`/destination/${place}`, b, { rating: 2, reviewText: "x" })).body.data._id;
  assert.deepEqual(await stats(), [3.5, 2]);
  await request(app).put(`${BASE}/${second}`).set(b.auth).send({ rating: 4, reviewText: "x" });
  assert.deepEqual(await stats(), [4.5, 2]);
  await request(app).delete(`${BASE}/${first}`).set(a.auth);
  assert.deepEqual(await stats(), [4, 1]);
  await request(app).delete(`${BASE}/${second}`).set(b.auth);
  assert.deepEqual(await stats(), [0, 0]);
});

test("an admin cannot type in a review average, and the map and category lists include the real one", async () => {
  const admin = await createUser({ role: "admin" });
  const places = buildApp("/d", destinationRoutes);
  const fake = { reviewAverage: 5, reviewCount: 999 };
  const created = await request(places).post("/d").set(admin.auth).send({
    name: "Ziro", address: "Arunachal", description: "Valley", history: "Old", significance: "Apatani", images: ["https://x.test/a.jpg"], category: ["Nature"],
    location: { type: "Point", coordinates: [93.8, 27.6] }, featured: true, ...fake,
  });
  assert.equal(created.status, 201, created.body.message);
  const id = created.body.data._id;
  assert.equal(created.body.data.reviewCount, 0);

  const updated = await request(places).put(`/d/${id}`).set(admin.auth).send({ address: "Lower Subansiri", ...fake });
  assert.deepEqual([updated.body.data.address, updated.body.data.reviewCount], ["Lower Subansiri", 0]);

  await post(`/destination/${id}`, admin, { rating: 4, reviewText: "x" });
  for (const path of ["/d", "/d/featured", "/d/category/Nature", "/d/map/filtered"]) {
    const [row] = (await request(places).get(path)).body.data;
    assert.deepEqual([row.reviewAverage, row.reviewCount], [4, 1], path);
  }
});
