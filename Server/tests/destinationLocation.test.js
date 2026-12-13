import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import { connectTestDb, clearTestDb, disconnectTestDb } from "./helpers/db.js";
import { createDestination, updateDestination } from "../Controllers/destinationController.js";
import Destination from "../Models/destinationModel.js";
import { roads } from "../services/roadDistance.js";

roads.refresh = async () => null; // no calls to the routing server from tests

const app = express().use(express.json());
app.post("/", createDestination);
app.put("/:id", updateDestination);

before(connectTestDb);
after(disconnectTestDb);
beforeEach(clearTestDb);

const place = (coordinates) => ({
  name: "Taj Mahal", address: "Agra", description: "d", history: "h", significance: "s", images: [], category: [],
  location: { type: "Point", coordinates },
});

test("a place in India is saved", async () => {
  assert.equal((await request(app).post("/").send(place([78.0421, 27.1751]))).status, 201);
});

test("swapped coordinates are refused, and the message says so", async () => {
  const res = await request(app).post("/").send(place([27.1751, 78.0421]));
  assert.equal(res.status, 400);
  assert.match(res.body.message, /swapped/);
  assert.equal(await Destination.countDocuments(), 0);
});

test("a place outside India is refused", async () => {
  const res = await request(app).post("/").send(place([-0.12, 51.5]));
  assert.equal(res.status, 400);
  assert.match(res.body.message, /outside India/);
});

test("an edit can't swap them either, and an edit without a location still works", async () => {
  const id = (await request(app).post("/").send(place([78.0421, 27.1751]))).body.data._id;
  assert.equal((await request(app).put(`/${id}`).send({ location: { type: "Point", coordinates: [27.1751, 78.0421] } })).status, 400);
  assert.equal((await request(app).put(`/${id}`).send({ "location.coordinates": [27.1751, 78.0421] })).status, 400);
  assert.equal((await request(app).put(`/${id}`).send({ description: "White marble" })).status, 200);
  assert.deepEqual([...(await Destination.findById(id)).location.coordinates], [78.0421, 27.1751]);
});
