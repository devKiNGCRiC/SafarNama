// Regression tests for the pre-launch security audit: each test is one attack that must fail.
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import express from "express";
import request from "supertest";
import { connectTestDb, clearTestDb, disconnectTestDb } from "./helpers/db.js";
import { buildApp } from "./helpers/app.js";
import { createUser } from "./helpers/users.js";
import UserRoute from "../Routes/UserRoute.js";
import reviewRoutes from "../Routes/reviews.js";
import bookingRoutes from "../Routes/bookingRoutes.js";
import { priceFor } from "../Controllers/bookingController.js";
import { processPayment } from "../Controllers/paymentController.js";
import { upload } from "../Middleware/uploadMiddleware.js";
import { validateEnv } from "../config/env.js";
import errorHandler from "../Middleware/errorHandler.js";
import Tour from "../Models/TourModel.js";
import Review from "../Models/ReviewModel.js";
import UserModel from "../Models/userModel.js";

let users, reviews, bookings;
before(async () => {
  await connectTestDb();
  await Review.syncIndexes(); // the one-review-per-person index
});
after(disconnectTestDb);
beforeEach(async () => {
  await clearTestDb();
  users = buildApp("/user", UserRoute);
  reviews = buildApp("/api/v1/review", reviewRoutes);
  bookings = buildApp("/api/v1/booking", bookingRoutes);
});

// --- #2 Change the ID in the URL ----------------------------------------------------------

test("a user cannot read another person's account record (email, last login)", async () => {
  const alice = await createUser();
  const bob = await createUser();
  const res = await request(users).get(`/user/${bob.user._id}`).set(alice.auth);
  assert.equal(res.status, 403);
  assert.equal(res.body.email, undefined);
});

test("a user can still read their own record, and an admin can read anyone's", async () => {
  const alice = await createUser();
  const admin = await createUser({ role: "admin" });
  const own = await request(users).get(`/user/${alice.user._id}`).set(alice.auth);
  assert.equal(own.status, 200);
  assert.equal(own.body.email, alice.user.email);
  assert.equal(own.body.password, undefined);
  const byAdmin = await request(users).get(`/user/${alice.user._id}`).set(admin.auth);
  assert.equal(byAdmin.status, 200);
});

test("a user cannot change another person's account", async () => {
  const alice = await createUser();
  const bob = await createUser();
  const res = await request(users).put(`/user/${bob.user._id}`).set(alice.auth).send({ firstName: "Hacked" });
  assert.equal(res.status, 403);
  assert.equal((await UserModel.findById(bob.user._id)).firstName, "Test");
});

// --- Account takeover with a stolen token ---------------------------------------------------

test("the password cannot be changed without the current password", async () => {
  const alice = await createUser();
  const res = await request(users).put(`/user/${alice.user._id}`).set(alice.auth).send({ password: "N3w@Password!" });
  assert.equal(res.status, 400);
  const fresh = await UserModel.findById(alice.user._id).select("+password");
  assert.equal(await fresh.comparePassword("Str0ng@Pass1"), true);
});

test("a user cannot permanently delete their account (or anyone's) without being an admin", async () => {
  const alice = await createUser();
  const res = await request(users).delete(`/user/${alice.user._id}`).set(alice.auth);
  assert.equal(res.status, 403);
  assert.ok(await UserModel.findById(alice.user._id));
});

// --- #8 Admin at signup / #11 Script in your username ---------------------------------------

test("role and account status in the body are ignored, and usernames keep the signup rules", async () => {
  const alice = await createUser();
  const sneaky = await request(users).put(`/user/${alice.user._id}`).set(alice.auth).send({ role: "admin", accountStatus: "active", firstName: "Alice" });
  assert.equal(sneaky.status, 200);
  assert.equal(sneaky.body.user.role, "user");

  const script = await request(users).put(`/user/${alice.user._id}`).set(alice.auth).send({ username: "<script>x</script>" });
  assert.equal(script.status, 400);

  const jsAvatar = await request(users).put(`/user/${alice.user._id}`).set(alice.auth).send({ avatar: "javascript:alert(1)" });
  assert.equal(jsAvatar.status, 400);
});

// --- #7 Redeem it 100 times (rating manipulation) -------------------------------------------

test("one person can review a tour only once", async () => {
  const alice = await createUser();
  const { insertedId: tourId } = await Tour.collection.insertOne({ name: "Ziro Valley Trek" });
  const send = () => request(reviews).post(`/api/v1/review/${tourId}`).set(alice.auth).send({ reviewText: "Lovely", rating: 5 });

  assert.equal((await send()).status, 200);
  assert.equal((await send()).status, 409);
  // Two requests fired at the same moment: the database index lets only one in
  await Review.deleteMany({});
  const results = await Promise.all([send(), send(), send()]);
  assert.equal(results.filter((r) => r.status === 200).length, 1);
  assert.equal(await Review.countDocuments({ productId: tourId }), 1);
});

test("reviews of a tour that does not exist are refused", async () => {
  const alice = await createUser();
  const res = await request(reviews).post("/api/v1/review/507f1f77bcf86cd799439011").set(alice.auth).send({ reviewText: "x", rating: 5 });
  assert.equal(res.status, 404);
});

// --- #4 Edit the price / #5 Order -1 items / #6 Fake a payment --------------------------------

test("the booking price comes from the tour, never from the browser", () => {
  const tour = { pricing: { adult: 2000, child: 1000, groupDiscount: { minPeople: 5, percentage: 10 } } };
  assert.equal(priceFor(tour, 2), 4000);
  assert.equal(priceFor(tour, 5), 9000); // 10% group discount
  assert.equal(priceFor({ pricing: {} }, 2), null);
});

test("bookings for -1, 0 or half a guest are refused", async () => {
  const alice = await createUser();
  const body = { tourId: "507f1f77bcf86cd799439011", userEmail: "a@b.co", fullName: "A B", phone: 9999999999, bookAt: "2099-01-01", totalAmount: 1 };
  for (const guestSize of [-1, 0, 0.5, "abc", 1000]) {
    const res = await request(bookings).post("/api/v1/booking").set(alice.auth).send({ ...body, guestSize });
    assert.equal(res.status, 400, `guestSize ${guestSize}`);
  }
});

test("a booking stores the server's price even when the browser sends ₹1", async () => {
  const alice = await createUser();
  const { insertedId: tourId } = await Tour.collection.insertOne({ name: "Tawang", title: "Tawang", pricing: { adult: 3000, child: 1500 } });
  const res = await request(bookings).post("/api/v1/booking").set(alice.auth).send({
    tourId: String(tourId), tourName: "FREE", userEmail: "a@b.co", fullName: "A B", phone: 9999999999,
    guestSize: 2, bookAt: "2099-01-01", totalAmount: 1,
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.totalAmount, 6000);
  assert.equal(res.body.data.tourName, "Tawang");
});

test("simulated payments are switched off in production", async () => {
  const before = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    let status;
    const res = { status: (s) => ((status = s), { json: () => {} }) };
    await processPayment({ body: {}, user: { _id: "x" } }, res);
    assert.equal(status, 503);
  } finally {
    process.env.NODE_ENV = before;
  }
});

// --- #12 Upload a non-photo -----------------------------------------------------------------

function uploadApp() {
  const app = express();
  app.post("/up", upload.single("avatar"), (req, res) => res.json({ filename: req.file.filename }));
  app.use(errorHandler);
  return app;
}

test("an HTML file pretending to be a PNG is refused", async () => {
  const res = await request(uploadApp()).post("/up")
    .attach("avatar", Buffer.from("<script>alert(1)</script>"), { filename: "evil.html", contentType: "image/png" });
  assert.equal(res.status, 400);
});

test("a real image is saved with an extension chosen by the server", async () => {
  const res = await request(uploadApp()).post("/up")
    .attach("avatar", Buffer.from([0x89, 0x50, 0x4e, 0x47]), { filename: "me.PNG", contentType: "image/png" });
  assert.equal(res.status, 200);
  assert.match(res.body.filename, /^avatar-\d+-[0-9a-f]{16}\.png$/);
  fs.rmSync(`uploads/${res.body.filename}`, { force: true });
});

test("production will not start without Cloudinary", () => {
  const env = { MONGO_DB: "m", JWT_SECRET_KEY: "x".repeat(40), NODE_ENV: "production", CLIENT_URL: "https://x.app" };
  assert.ok(validateEnv(env).errors.some((e) => /Cloudinary/.test(e)));
  const withCloudinary = { ...env, CLOUDINARY_CLOUD_NAME: "c", CLOUDINARY_API_KEY: "k", CLOUDINARY_API_SECRET: "s" };
  assert.equal(validateEnv(withCloudinary).errors.length, 0);
  assert.ok(validateEnv({ ...withCloudinary, USE_CLOUDINARY: "false" }).errors.some((e) => /Cloudinary/.test(e)));
});
