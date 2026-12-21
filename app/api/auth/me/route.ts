import { apiHandler } from "@/lib/api-handler";
import { updateProfileSchema } from "@/features/auth/auth.schema";
import { getCurrentUser, updateProfile } from "@/features/auth/auth.service";

/** GET /api/auth/me → who am I? */
export const GET = apiHandler({}, () => getCurrentUser());

/** PATCH /api/auth/me → update my profile */
export const PATCH = apiHandler({ auth: true, body: updateProfileSchema }, ({ userId, body }) =>
  updateProfile(userId, body),
);