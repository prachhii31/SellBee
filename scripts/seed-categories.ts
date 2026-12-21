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

    // "For Sale: Houses & Apartments" → "for-sale-houses-and-apartments"
  const toSlug = (s: string) =>
    s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  for (const [order, c] of DEFAULT_CATEGORIES.entries()) {
    const { subcategories, ...main } = c;

    // 1. Save the main category and get its _id back
    const saved = await Category.findOneAndUpdate(
      { slug: main.slug },
      { $set: { ...main, order, parent: null } },
      { upsert: true, new: true },
    );

    // 2. Save each subcategory with parent = the main category
  await Category.bulkWrite(
    subcategories.map((name, i) => ({
        updateOne: {
          filter: { slug: `${main.slug}-${toSlug(name)}` },
          update: { $set: { name, order: i, parent: saved._id } },
          upsert: true,
        },
      })),
    );
  }
  console.log(`Seeded ${DEFAULT_CATEGORIES.length} categories with subcategories`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
