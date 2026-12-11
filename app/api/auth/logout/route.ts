import { apiHandler } from "@/lib/api-handler";
import { logout } from "@/features/auth/auth.service";

export const POST = apiHandler({}, () => logout());
