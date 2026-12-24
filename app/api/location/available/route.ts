import { apiHandler } from "@/lib/api-handler";
import { connectDB } from "@/lib/db";
import { Ad } from "@/features/ads/ad.model";

export const GET = apiHandler({}, async () => {
  await connectDB();
  const cities = await Ad.distinct("location.city", { adminHidden: { $ne: true }, status: "active", expiresAt: { $gt: new Date() } });
  return cities.sort();
});
