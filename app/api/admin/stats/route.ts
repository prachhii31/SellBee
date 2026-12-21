import { apiHandler } from "@/lib/api-handler";
import { getAdminStats, requireAdmin } from "@/features/admin/admin.service";

export const GET = apiHandler({}, async () => {
  await requireAdmin();
  return getAdminStats();
});