import { apiHandler } from "@/lib/api-handler";
import { listAdsBySeller } from "@/features/ads/ads.service";

export const GET = apiHandler({ auth: true }, ({ userId }) => listAdsBySeller(userId));
