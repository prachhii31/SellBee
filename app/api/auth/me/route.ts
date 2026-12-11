import { apiHandler } from "@/lib/api-handler";
import { getCurrentUser } from "@/features/auth/auth.service";

export const GET = apiHandler({}, () => getCurrentUser());
