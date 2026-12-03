import { museumExhibits } from "@repo/types";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { Exhibit } from "../models/exhibit.js";

async function seedExhibits() {
  await mongoose.connect(env.MONGODB_URI);
  await Exhibit.bulkWrite(
    museumExhibits.map((exhibit) => ({
      updateOne: {
        filter: { id: exhibit.id },
        update: { $set: exhibit },
        upsert: true,
      },
    })),
  );
  await mongoose.disconnect();
  console.info(`Seeded ${museumExhibits.length} museum exhibits.`);
}

seedExhibits().catch(async (error: unknown) => {
  console.error("Unable to seed museum exhibits", error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
