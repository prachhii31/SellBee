import { apiHandler } from "@/lib/api-handler";
import { adFiltersSchema, createAdSchema } from "@/features/ads/ads.schema";
import { createAd, listAds } from "@/features/ads/ads.service";

export const GET = apiHandler({}, ({ req }) => {
  const params = req.nextUrl.searchParams;
  const raw = Object.fromEntries(Array.from(new Set(params.keys()), key => {
    const values = params.getAll(key);
    return [key, values.length === 1 ? values[0] : values];
  }));
  return listAds(adFiltersSchema.parse(raw));
});

export const POST = apiHandler({ auth: true, body: createAdSchema, status: 201 }, ({ userId, body }) =>
  createAd(userId, body),
);
