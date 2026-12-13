// Corrects wrong facts in the places and tours that came from the old sample data (checked 13 Dec 2026).
//   node utils/fixTravelData.js           shows what would change, writes nothing
//   node utils/fixTravelData.js --apply   saves a backup file first, then writes
// Running it twice is safe: the second run finds nothing to do.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import mongoose from "mongoose";
import { isInIndia } from "./indiaCoordinates.js";

// 112 and 1363 work in every state: https://www.incredibleindia.gov.in/en/emergency
const NUMBERS = [
  { name: "All emergencies (police, fire, ambulance)", number: "112", type: "All India" },
  { name: "Tourist helpline", number: "1363", type: "All India, 24 hours" },
];

const point = (lat, lng) => ({ type: "Point", coordinates: [lng, lat] });
const permit = (name, required, howToObtain, cost, validityPeriod) => [{ name, required, howToObtain, cost, validityPeriod }];

const PLACES = {
  "Taj Mahal": {
    location: point(27.1751, 78.0421),
    permits: permit(
      "Entry ticket",
      true,
      "Buy it online or at the gate. Closed on Fridays. The main mausoleum needs an extra ₹200 ticket.",
      "₹50 for Indians, ₹1,100 for foreigners",
      "one entry",
    ),
  },
  "Meenakshi Amman Temple": { location: point(9.9195, 78.1193) },
  "Valley of Flowers": {
    location: point(30.728, 79.605),
    category: ["Nature", "Mountain", "Park"],
    permits: permit(
      "National park entry permit",
      true,
      "Buy it at the forest check post in Ghangaria; it can't be booked ahead. The valley is open from 1 June to 31 October. Enter between 7 AM and 2 PM.",
      "₹150 for Indians, ₹600 for foreigners",
      "3 days",
    ),
  },
  "Tawang Monastery": {
    location: point(27.5861, 91.8594),
    permits: permit(
      "Inner Line Permit",
      true,
      "Apply online at eilp.arunachal.gov.in before you travel. It is checked when you enter Arunachal Pradesh.",
      "₹300 for up to 3 days, ₹500 for 4 to 14 days",
      "up to 14 days",
    ),
    "bestTimeToVisit.season": "Spring and autumn",
    "bestTimeToVisit.months": ["March", "April", "May", "September", "October"],
    "bestTimeToVisit.description": "Roads are clearest in spring and autumn. In winter, snow can close Sela Pass.",
    "seasonality.peakSeason.months": ["March", "April", "May", "September", "October"],
    "seasonality.peakSeason.advantages": ["Clear roads", "Mild weather"],
    "seasonality.peakSeason.disadvantages": ["Higher prices"],
    "seasonality.offSeason.months": ["December", "January", "February"],
    "seasonality.offSeason.advantages": ["Snow-covered landscapes", "Fewer visitors"],
    "seasonality.offSeason.disadvantages": ["Very cold", "Roads can be blocked by snow"],
  },
  "Jammu and Kashmir": {
    // Srinagar. The old point was in the mountains, 170 km away from the lake and slopes described.
    location: point(34.0837, 74.7973),
    permits: permit(
      "No permit needed",
      false,
      "Srinagar, Gulmarg, Pahalgam and Sonamarg need no permit. Carry your original photo ID: border areas such as Gurez have check posts.",
    ),
    "weather.rainfallPattern": "Most rain and snow falls in winter and spring. Srinagar gets little monsoon rain.",
  },
  Kohima: {
    permits: permit("Inner Line Permit", true, "Apply online at ilp.nagaland.gov.in before you travel.", "₹200", "30 days"),
  },
  Manipur: {
    permits: permit("Inner Line Permit", true, "Apply online at manipurilponline.mn.gov.in before you travel.", "₹100", "30 days"),
  },
  Mizoram: {
    permits: permit(
      "Inner Line Permit",
      true,
      "Apply to the Government of Mizoram before you travel, and check the current fee when you apply.",
      undefined,
      "15 days",
    ),
  },
  "Bodh Gaya": {
    permits: permit("No permit needed", false, "Entry to the Mahabodhi Temple is free. Phones and cameras are restricted inside."),
  },
  "Kaziranga National Park": { category: ["Wildlife", "Nature", "Park"] },
};

// Wrong words inside longer texts: [place, field, old, new]
const WORDS = [
  ["Valley of Flowers", "history", "Frank Smith", "Frank S. Smythe"],
  ["Mumbai", "activities", "built in 1911 to commemorate the visit of King George V.", "built to mark King George V's visit in 1911 and opened in 1924."],
  ["Taj Mahal", "activities", '"name":"petha"', '"name":"Taj Mahal by moonlight"'],
  ["Goa", "history", "before it was annexed by India in 1961", "until it was liberated and joined India in 1961"],
];

const TOURS = {
  "Taj Mahal Day Tour": { place: "Taj Mahal", set: { startingLocation: "Agra Cantt Railway Station", meetingPoint: { address: "Agra Cantt Railway Station, Agra", coordinates: [77.9905, 27.1581], time: "6:00 AM" } } },
  "Taj Mahal Sunrise Tour": { place: "Taj Mahal" },
  "Meenakshi Temple Cultural Retreat": { place: "Meenakshi Amman Temple" },
  "Kamakhaya Temple Visit": { rename: ["Kamakhaya", "Kamakhya"] },
  "Gateway of India Tour": { words: ["built to commemorate the visit of King George V in 1911", "built to mark King George V's visit in 1911 and opened in 1924"] },
};

const read = (doc, path) => path.split(".").reduce((o, k) => o?.[k], doc);
const replaceIn = (value, from, to) => JSON.parse(JSON.stringify(value).replaceAll(from, to));
const plain = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const deadLink = (url) => !url || /^https?:\/\/(www\.)?(example\.com|google\.com\/url)/.test(url);

// Unset fields would be stored as null. ObjectIds have to stay ObjectIds.
const withoutEmpty = (set) => Object.fromEntries(Object.entries(set).map(([k, v]) => [k, k === "destination" ? v : plain(v)]));

/** Only the fields that really differ, so a second run has nothing to do. */
const differing = (doc, set) =>
  Object.fromEntries(
    Object.entries(set).filter(([k, v]) => v !== undefined && !isDeepStrictEqual(plain(read(doc, k)), plain(v))),
  );

export function placeChanges(d) {
  const set = { ...PLACES[d.name] };
  if (d.healthSafety) {
    // The local numbers are sample values ("0385-1234567") or could not be confirmed, so the national ones replace them.
    set["healthSafety.emergencyContacts"] = NUMBERS;
    set["healthSafety.medicalFacilities"] = (d.healthSafety.medicalFacilities || [])
      .filter((h) => !/Kaziranga Medical Center|Jaipur Fortis/.test(h.name))
      .map(({ phone, distance, ...h }) => h);
  }
  if (d.educationalResources) set.educationalResources = d.educationalResources.filter((r) => !deadLink(r.link));
  for (const [place, field, from, to] of WORDS) if (place === d.name && d[field]) set[field] = replaceIn(d[field], from, to);
  // pictures that only ever pointed at example.com or a Google results page
  for (const field of ["activities", "cuisine"]) {
    const rows = set[field] || plain(d[field]);
    if (rows?.some((r) => r.image && deadLink(r.image))) set[field] = rows.map(({ image, ...r }) => (deadLink(image) ? r : { ...r, image }));
  }
  return differing(d, set);
}

export function tourChanges(t, placeIds) {
  const { place, set = {}, rename, words } = TOURS[t.name] || {};
  const next = { ...set };
  if (place && placeIds[place]) next.destination = placeIds[place];
  if (rename) for (const f of ["name", "title", "description", "highlights", "itinerary", "meetingPoint"]) if (t[f]) next[f] = replaceIn(t[f], ...rename);
  if (words) next.description = replaceIn(t.description, ...words);
  const p = t.meetingPoint?.coordinates;
  if (!next.meetingPoint && p?.length === 2 && !isInIndia(p) && isInIndia([p[1], p[0]])) next["meetingPoint.coordinates"] = [p[1], p[0]];
  return differing(t, next);
}

export async function fixTravelData(db, { apply = false, backupDir = ".", log = console.log } = {}) {
  const places = await db.collection("destinations").find().toArray();
  const tours = await db.collection("tours").find().toArray();
  const ids = Object.fromEntries(places.map((d) => [d.name, d._id]));
  const work = [
    ...places.map((d) => ["destinations", d, placeChanges(d)]),
    ...tours.map((t) => ["tours", t, tourChanges(t, ids)]),
  ].filter(([, , set]) => Object.keys(set).length);

  for (const [, doc, set] of work) {
    log(`\n${doc.name}`);
    for (const [k, v] of Object.entries(set)) log(`  ${k}\n    was ${JSON.stringify(read(doc, k))?.slice(0, 160)}\n    now ${JSON.stringify(v).slice(0, 160)}`);
  }
  if (apply && work.length) {
    const file = `${backupDir}/travel-data-backup-${Date.now()}.json`;
    fs.writeFileSync(file, JSON.stringify({ destinations: places, tours }, null, 1));
    log(`\nBackup saved: ${file}`);
    for (const [name, doc, set] of work) await db.collection(name).updateOne({ _id: doc._id }, { $set: withoutEmpty(set) });
  }
  log(`\n${work.length} records ${apply ? "corrected" : "would change. Nothing was written. Add --apply to write"}.`);
  return work.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { default: dotenv } = await import("dotenv");
  dotenv.config();
  await mongoose.connect(process.env.MONGO_DB, { serverSelectionTimeoutMS: 8000, autoIndex: false });
  try {
    await fixTravelData(mongoose.connection.db, { apply: process.argv.includes("--apply") });
  } finally {
    await mongoose.disconnect();
  }
}
