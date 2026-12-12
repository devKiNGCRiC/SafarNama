import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { connectTestDb, clearTestDb, disconnectTestDb } from "./helpers/db.js";
import { buildApp } from "./helpers/app.js";
import { createUser } from "./helpers/users.js";
import blogRoutes from "../Routes/BlogRoutes.js";
import Blog from "../Models/blogModel.js";

const BASE = "/api/v1/blog";
const MISSING = "507f1f77bcf86cd799439011";
let app, author, blog;

before(connectTestDb);
after(disconnectTestDb);
beforeEach(async () => {
  await clearTestDb();
  app = buildApp(BASE, blogRoutes);
  author = await createUser();
  blog = await Blog.create({ title: "Ziro", description: "Rice fields", image: "https://x.test/a.jpg", user: author.user._id });
});

const like = (who, id = blog._id) => request(app).post(`${BASE}/${id}/like`).set(who.auth);
const unlike = (who, id = blog._id) => request(app).delete(`${BASE}/${id}/like`).set(who.auth);
const read = (who) => {
  const r = request(app).get(`${BASE}/get-blog/${blog._id}`);
  return who ? r.set(who.auth) : r;
};

test("a like is saved, counted once per person, and can be taken back", async () => {
  const [a, b] = [await createUser(), await createUser()];
  assert.deepEqual((await like(a)).body.data, { likeCount: 1, likedByMe: true });
  assert.deepEqual((await like(a)).body.data, { likeCount: 1, likedByMe: true });
  assert.deepEqual((await like(b)).body.data, { likeCount: 2, likedByMe: true });
  assert.deepEqual((await unlike(a)).body.data, { likeCount: 1, likedByMe: false });
  assert.deepEqual((await unlike(a)).body.data, { likeCount: 1, likedByMe: false });
});

test("reading a blog shows the count and whether I liked it, never who liked it", async () => {
  const a = await createUser();
  await like(a);
  const mine = (await read(a)).body.blog;
  assert.deepEqual([mine.likeCount, mine.likedByMe, mine.likes], [1, true, undefined]);
  const visitor = (await read()).body.blog;
  assert.deepEqual([visitor.likeCount, visitor.likedByMe, visitor.user.username], [1, false, author.user.username]);
  const list = (await request(app).get(`${BASE}/all-blog`)).body.blogs;
  assert.equal(list[0].likes, undefined);
});

test("a blog from before likes existed reads as zero likes", async () => {
  await Blog.collection.updateOne({ _id: blog._id }, { $unset: { likes: 1 } });
  assert.equal((await read()).body.blog.likeCount, 0);
});

test("liking needs a login and a real blog", async () => {
  assert.equal((await request(app).post(`${BASE}/${blog._id}/like`)).status, 401);
  assert.equal((await like(author, MISSING)).status, 404);
  assert.equal((await like(author, "nope")).status, 400);
});

test("editing a blog keeps its likes, and likes cannot be set through an edit", async () => {
  await like(await createUser());
  const res = await request(app).put(`${BASE}/update-blog/${blog._id}`).set(author.auth).send({ title: "New", likes: [] });
  assert.equal(res.status, 200);
  assert.equal((await read()).body.blog.likeCount, 1);
});
