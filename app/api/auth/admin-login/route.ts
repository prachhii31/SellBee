import { apiHandler } from "@/lib/api-handler";
import { loginSchema } from "@/features/auth/auth.schema";
import { login } from "@/features/auth/auth.service";

export const POST = apiHandler({ body: loginSchema }, ({ body }) => login(body, true));
