import { apiHandler } from "@/lib/api-handler";
import { changePasswordSchema } from "@/features/auth/auth.schema";
import { changePassword } from "@/features/auth/auth.service";

/** PATCH /api/auth/password → change my password */
export const PATCH = apiHandler({ auth: true, body: changePasswordSchema }, ({ userId, body }) =>
  changePassword(userId, body),
);
