import { apiHandler } from "@/lib/api-handler";
import { adFiltersSchema, createAdSchema } from "@/features/ads/ads.schema";
import { createAd, listAds } from "@/features/ads/ads.service";

export const GET = apiHandler({ query: adFiltersSchema }, ({ query }) => listAds(query));

export const POST = apiHandler({ auth: true, body: createAdSchema, status: 201 }, ({ userId, body }) =>
  createAd(userId, body),
);
