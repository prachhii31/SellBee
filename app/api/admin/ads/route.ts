import { apiHandler } from "@/lib/api-handler";
import { listAdsQuery } from "@/features/admin/admin.schema";
import { listAllAds, requireAdmin } from "@/features/admin/admin.service";

export const GET = apiHandler({ query: listAdsQuery }, async ({ query }) => {
  await requireAdmin();
  return listAllAds(query.q, query.status);
});