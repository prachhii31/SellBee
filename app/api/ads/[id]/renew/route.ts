import { apiHandler } from "@/lib/api-handler";
import { renewAd } from "@/features/ads/ads.service";

/** POST /api/ads/:id/renew → another 30 days for my ad */
export const POST = apiHandler({ auth: true }, ({ params, userId }) => renewAd(params.id, userId));
