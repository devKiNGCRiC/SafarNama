// Adds the first eco-guides to an empty Guides page:  npm run starter-guides
// They are published under the first admin's name, or the account named in GUIDE_AUTHOR. A guide whose title already exists is skipped,
// so it is safe to run twice and never overwrites anything.
import dotenv from "dotenv";
import mongoose from "mongoose";
import { pathToFileURL } from "url";
import EcoGuide from "../Models/ecoGuideModel.js";
import UserModel from "../Models/userModel.js";
import { STARTER_GUIDES } from "../Data/starterGuides.js";
import { parseGuideInput } from "./ecoGuideInput.js";

export async function addStarterGuides(username) {
  const author = await UserModel.findOne(username ? { username } : { role: "admin" }).sort({ _id: 1 });
  if (!author) {
    throw new Error(
      username
        ? `No account is called ${username}.`
        : "No admin account found. Create one (npm run create-admin) or name an author: GUIDE_AUTHOR=<username>",
    );
  }
  const added = [];
  // last one first, so the list (newest on top) shows them in the order of the file
  for (const { image, ...fields } of [...STARTER_GUIDES].reverse()) {
    if (await EcoGuide.exists({ title: fields.title })) continue;
    const { data, errors } = parseGuideInput(fields);
    if (errors.length) throw new Error(`${fields.title}: ${errors[0]}`);
    await EcoGuide.create({ ...data, images: [image], author: author._id });
    added.push(fields.title);
  }
  return { author: author.username, added };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  dotenv.config();
  await mongoose.connect(process.env.MONGO_DB, { serverSelectionTimeoutMS: 8000, autoIndex: false });
  try {
    const { author, added } = await addStarterGuides(process.env.GUIDE_AUTHOR);
    console.log(added.length ? `Added as ${author}:\n- ${added.join("\n- ")}` : "All starter guides are already there.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
