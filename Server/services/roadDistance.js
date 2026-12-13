// Road distance and driving time from the start cities to a place.
//
// Routes come from the free OpenStreetMap routing server. Its rules: at most one request a second, no heavy use,
// credit OpenStreetMap. So each place is looked up once and the answer is stored on the destination.
// Two things are corrected here:
//  - The shortest road to the Northeast often cuts through Bangladesh or Nepal, which a visitor can't drive.
//    Such routes are made to pass through towns on the Indian side.
//  - The server assumes empty, perfect roads, so its times are stretched to what Indian roads really take.
import fs from "node:fs";
import { START_CITIES } from "../Data/startCities.js";
import Destination from "../Models/destinationModel.js";

const STATES = JSON.parse(fs.readFileSync(new URL("../Data/indiaStates.json", import.meta.url)));
const HILLS = new Set([
  "Jammu and Kashmir", "Ladakh", "Himachal Pradesh", "Uttarakhand", "Sikkim",
  "Arunachal Pradesh", "Nagaland", "Manipur", "Mizoram", "Tripura", "Meghalaya",
]);
const PLAINS_FACTOR = 1.35;
const HILLS_FACTOR = 2;

const PURNIA = [87.47, 25.78];
const SILIGURI = [88.43, 26.71]; // the only land link between the Northeast and the rest of India
const GUWAHATI = [91.74, 26.14];
const SILCHAR = [92.79, 24.82];
const GORAKHPUR = [83.37, 26.76];
const LUCKNOW = [80.95, 26.85];

const ROUTER = () => process.env.ROUTING_URL || "https://routing.openstreetmap.de/routed-car";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const isNortheast = ([lng, lat]) => lng > 89.6 && lat > 21.5;

const inRing = ([x, y], ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

/** The state a point lies in. A point just past a border (the outline is simplified) gets the nearest state; abroad is null. */
export const stateAt = (point) => {
  for (const [name, rings] of Object.entries(STATES)) if (rings.some((r) => inRing(point, r))) return name;
  let best = [0.08, null]; // degrees, about 8 km
  for (const [name, rings] of Object.entries(STATES))
    for (const ring of rings)
      for (const [x, y] of ring) {
        const off = Math.hypot(x - point[0], y - point[1]);
        if (off < best[0]) best = [off, name];
      }
  return best[1];
};

/** What a line on the map means for a driver: does it leave India, and how much slower is the trip in real life? */
export const readLine = (line) => {
  let total = 0;
  let hills = 0;
  let abroad = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const length = Math.hypot((b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), b[1] - a[1]);
    const steps = Math.max(1, Math.ceil(length / 0.15)); // look every 15 km or so
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const state = stateAt([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      total += length / steps;
      if (!state) abroad += length / steps;
      else if (HILLS.has(state)) hills += length / steps;
    }
  }
  const hillShare = total ? hills / total : 0;
  return { abroadKm: abroad * 111, factor: PLAINS_FACTOR + (HILLS_FACTOR - PLAINS_FACTOR) * hillShare };
};

export function createRoads({ fetch: get = globalThis.fetch, pause = 1100 } = {}) {
  const legs = new Map(); // city to Siliguri is the same for every place in the Northeast
  let last = 0;

  const ask = async (points) => {
    await wait(Math.max(0, last + pause - Date.now()));
    last = Date.now();
    const path = points.map((p) => p.join(",")).join(";");
    const res = await get(`${ROUTER()}/route/v1/driving/${path}?overview=simplified&geometries=geojson`, {
      headers: { "User-Agent": process.env.ROUTING_USER_AGENT || "eco-travel-distances/1.0" },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`Routing server answered ${res.status}`);
    const body = await res.json();
    if (body.code !== "Ok" || !body.routes?.length) return null;
    const [route] = body.routes;
    const { abroadKm, factor } = readLine(route.geometry.coordinates);
    return {
      km: route.distance / 1000,
      minutes: (route.duration / 60) * factor,
      abroadKm,
      gapKm: body.waypoints.at(-1).distance / 1000,
    };
  };

  // The first route that stays in India; null if none does.
  const within = async (from, to, detours) => {
    for (const via of [[], ...detours]) {
      const leg = await ask([from, ...via, to]);
      if (leg && leg.abroadKm < 12) return leg;
    }
    return null;
  };
  const cached = async (from, to, detours) => {
    const key = `${from}>${to}`;
    if (!legs.has(key)) legs.set(key, await within(from, to, detours));
    return legs.get(key);
  };

  const route = async (from, to) => {
    if (isNortheast(from) === isNortheast(to))
      return isNortheast(from) ? within(from, to, [[SILCHAR], [GUWAHATI, SILCHAR]]) : within(from, to, [[GORAKHPUR], [PURNIA], [LUCKNOW]]);
    const eastward = isNortheast(to);
    const west = eastward ? from : to;
    const east = eastward ? to : from;
    const a = eastward ? await cached(west, SILIGURI, [[PURNIA], [GORAKHPUR, PURNIA], [LUCKNOW, PURNIA]]) : await within(SILIGURI, west, [[PURNIA], [PURNIA, GORAKHPUR], [PURNIA, LUCKNOW]]);
    const b = eastward ? await cached(SILIGURI, east, [[GUWAHATI], [GUWAHATI, SILCHAR]]) : await cached(east, SILIGURI, [[GUWAHATI], [SILCHAR, GUWAHATI]]);
    return a && b && { km: a.km + b.km, minutes: a.minutes + b.minutes, gapKm: eastward ? b.gapKm : a.gapKm };
  };

  /** { gapKm, from: { Delhi: { km, minutes }, … } }; a city with no road (or no answer) is left out. */
  const roadsTo = async (point) => {
    const from = {};
    let gapKm = 0;
    for (const [city, start] of Object.entries(START_CITIES)) {
      const r = await route(start, point);
      if (!r) continue;
      gapKm = r.gapKm;
      from[city] = { km: Math.round(r.km), minutes: Math.round(r.minutes) };
    }
    return { gapKm: Math.round(gapKm), from };
  };

  // One place at a time, whoever asks: the routing server allows one request a second.
  let queue = Promise.resolve();
  const refresh = (id) => {
    const job = queue.then(async () => {
      const place = await Destination.findById(id).select("location").lean();
      const point = place?.location?.coordinates;
      if (point?.length !== 2) return null;
      const road = await roadsTo(point);
      if (!Object.keys(road.from).length) return null;
      // Only if the place hasn't moved while we were asking
      await Destination.updateOne({ _id: id, "location.coordinates": point }, { $set: { road } }, { timestamps: false });
      return road;
    });
    queue = job.catch(() => {});
    return job;
  };

  return { route, roadsTo, refresh };
}

export const roads = createRoads();
