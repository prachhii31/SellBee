import { apiHandler } from "@/lib/api-handler";
import { adStatusSchema } from "@/features/admin/admin.schema";
import { adminDeleteAd, requireAdmin, setAdStatus } from "@/features/admin/admin.service";

export const PATCH = apiHandler({ body: adStatusSchema }, async ({ params, body }) =>
  setAdStatus(await requireAdmin(), params.id, body.status),
);

export const DELETE = apiHandler({}, async ({ params }) => adminDeleteAd(await requireAdmin(), params.id));