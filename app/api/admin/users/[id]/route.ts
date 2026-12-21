import { apiHandler } from "@/lib/api-handler";
import { updateUserSchema } from "@/features/admin/admin.schema";
import { deleteUser, requireAdmin, updateUser } from "@/features/admin/admin.service";

export const PATCH = apiHandler({ body: updateUserSchema }, async ({ params, body }) =>
  updateUser(await requireAdmin(), params.id, body),
);

export const DELETE = apiHandler({}, async ({ params }) => deleteUser(await requireAdmin(), params.id));