/**
 * Seeds the default categories. Run with: npm run seed
 * Safe to run repeatedly: it upserts by slug.
 */
import mongoose from "mongoose";
import { DEFAULT_CATEGORIES } from "../config/constants";
import { Category } from "../features/categories/category.model";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local");
  await mongoose.connect(uri);

  await Category.bulkWrite(
    DEFAULT_CATEGORIES.map((c, order) => ({
      updateOne: { filter: { slug: c.slug }, update: { $set: { ...c, order } }, upsert: true },
    })),
  );
  console.log(`Seeded ${DEFAULT_CATEGORIES.length} categories`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
