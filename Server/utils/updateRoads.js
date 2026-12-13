// Looks up road distances for places that don't have them yet:  npm run roads
// With --all it looks them all up again. About half a minute per place.
import dotenv from "dotenv";
import mongoose from "mongoose";
import Destination from "../Models/destinationModel.js";
import { roads } from "../services/roadDistance.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_DB, { serverSelectionTimeoutMS: 8000, autoIndex: false });
try {
  const places = await Destination.find(process.argv.includes("--all") ? {} : { road: { $exists: false } }).select("name").lean();
  console.log(`${places.length} places to look up`);
  for (const { _id, name } of places) {
    const road = await roads.refresh(_id).catch((err) => console.error(name, err.message));
    const { km, minutes } = road?.from?.Delhi || {};
    console.log(name, road ? `${Object.keys(road.from).length} cities, from Delhi ${km} km, ${Math.round(minutes / 60)} h` : "no answer");
  }
} finally {
  await mongoose.disconnect();
}
