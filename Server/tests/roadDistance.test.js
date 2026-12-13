import { test, before, after, beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import { connectTestDb, clearTestDb, disconnectTestDb } from "./helpers/db.js";
import { createRoads, readLine, roads, stateAt } from "../services/roadDistance.js";
import { START_CITIES } from "../Data/startCities.js";
import { START_CITIES as CLIENT_CITIES } from "../../client/src/utils/distance.js";
import { createDestination, updateDestination } from "../Controllers/destinationController.js";
import Destination from "../Models/destinationModel.js";

before(connectTestDb);
after(disconnectTestDb);
beforeEach(clearTestDb);

// A pretend routing server: straight lines between the points asked for, 60 km/h.
const fakeServer = (asked = []) => async (url) => {
  const points = url.match(/driving\/([^?]+)/)[1].split(";").map((p) => p.split(",").map(Number));
  asked.push(points);
  const deg = points.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
  return {
    ok: true,
    json: async () => ({
      code: "Ok",
      routes: [{ distance: deg * 111000, duration: deg * 111 * 60, geometry: { coordinates: points } }],
      waypoints: points.map(() => ({ distance: 30 })),
    }),
  };
};
const place = (extra = {}) => ({
  name: "Taj Mahal", address: "Agra", description: "d", history: "h", significance: "s", images: [], category: [],
  location: { type: "Point", coordinates: [78.0421, 27.1751] }, ...extra,
});

test("the server and the app offer the same start cities", () => assert.deepEqual(START_CITIES, CLIENT_CITIES));

test("knows states, and that Dhaka and Kathmandu are abroad", () => {
  assert.equal(stateAt([78.04, 27.17]), "Uttar Pradesh");
  assert.equal(stateAt([91.86, 27.58]), "Arunachal Pradesh");
  assert.equal(stateAt([90.41, 23.81]), null);
  assert.equal(stateAt([85.32, 27.71]), null);
});

test("hill roads are stretched more than roads in the plains", () => {
  assert.equal(readLine([[77.5, 28], [78, 27.2]]).factor.toFixed(2), "1.35");
  assert.ok(readLine([[92.4, 27.3], [91.9, 27.5]]).factor > 1.9);
});

test("a route to the Northeast goes round Bangladesh, through Siliguri", async () => {
  const asked = [];
  const r = await createRoads({ fetch: fakeServer(asked), pause: 0 }).route(START_CITIES.Kolkata, [91.27, 23.83]);
  assert.ok(asked.some((points) => points.some(([lng, lat]) => lng === 88.43 && lat === 26.71)));
  assert.ok(!asked.some((points) => points.length === 2 && points[0][1] < 23 && points[1][1] < 24), "never asks for the direct road");
  assert.ok(r.km > 900, `${r.km} km`);
});

test("a place gets one answer per city; a city without an answer is left out", async () => {
  const ok = fakeServer();
  const get = async (url) => (url.includes("/driving/74.7973") ? { ok: true, json: async () => ({ code: "NoRoute" }) } : ok(url));
  const { from } = await createRoads({ fetch: get, pause: 0 }).roadsTo([78.0421, 27.1751]);
  assert.equal(Object.keys(from).length, Object.keys(START_CITIES).length - 1);
  assert.equal(from.Srinagar, undefined);
  assert.ok(from.Delhi.km > 150 && from.Delhi.km < 260);
  assert.ok(from.Delhi.minutes > from.Delhi.km);
});

test("refresh stores the answer on the place", async () => {
  const d = await Destination.create(place());
  await createRoads({ fetch: fakeServer(), pause: 0 }).refresh(d._id);
  assert.ok((await Destination.findById(d._id).lean()).road.from.Delhi.km > 150);
});

test("a failing routing server changes nothing", async () => {
  const d = await Destination.create(place());
  await assert.rejects(createRoads({ fetch: async () => ({ ok: false, status: 503 }), pause: 0 }).refresh(d._id));
  assert.equal((await Destination.findById(d._id).lean()).road, undefined);
});

test("adding or moving a place asks for new distances; other edits keep them", async () => {
  const asked = mock.method(roads, "refresh", async () => null);
  const app = express().use(express.json());
  app.post("/", createDestination);
  app.put("/:id", updateDestination);
  const id = (await request(app).post("/").send(place({ road: { from: { Delhi: { km: 1, minutes: 1 } } } }))).body.data._id;
  assert.equal(asked.mock.callCount(), 1);
  assert.equal((await Destination.findById(id).lean()).road, undefined, "nobody can send distances in");

  await Destination.updateOne({ _id: id }, { $set: { road: { gapKm: 0, from: { Delhi: { km: 230, minutes: 240 } } } } });
  await request(app).put(`/${id}`).send({ description: "Marble", location: { type: "Point", coordinates: [78.0421, 27.1751] } });
  assert.equal(asked.mock.callCount(), 1);
  assert.equal((await Destination.findById(id).lean()).road.from.Delhi.km, 230);

  await request(app).put(`/${id}`).send({ location: { type: "Point", coordinates: [77.6, 27.5] } });
  assert.equal(asked.mock.callCount(), 2);
  assert.equal((await Destination.findById(id).lean()).road, undefined, "old distances are wrong now");
  asked.mock.restore();
});
