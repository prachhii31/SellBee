/**
 * One-time fix for ads saved before ad expiry existed: gives each one
 * an expiry date of createdAt + AD_EXPIRY_DAYS. Run with: npm run backfill:expiry
 * Safe to run again: it only touches ads that have no expiresAt yet.
 */
import mongoose from "mongoose";
import { AD_EXPIRY_DAYS } from "../config/constants";
import { Ad } from "../features/ads/ad.model";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local");
  await mongoose.connect(uri);

  const result = await Ad.collection.updateMany({ expiresAt: { $exists: false } }, [
    { $set: { expiresAt: { $dateAdd: { startDate: "$createdAt", unit: "day", amount: AD_EXPIRY_DAYS } } } },
  ]);
  console.log(`Gave ${result.modifiedCount} old ad(s) an expiry date`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
