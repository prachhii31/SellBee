import { apiHandler } from "@/lib/api-handler";
import { listUsersQuery } from "@/features/admin/admin.schema";
import { listUsers, requireAdmin } from "@/features/admin/admin.service";

export const GET = apiHandler({ query: listUsersQuery }, async ({ query }) => {
  await requireAdmin();
  return listUsers(query.type, query.q);
});