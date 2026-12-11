import { apiHandler } from "@/lib/api-handler";
import { registerSchema } from "@/features/auth/auth.schema";
import { register } from "@/features/auth/auth.service";

export const POST = apiHandler({ body: registerSchema, status: 201 }, ({ body }) => register(body));
