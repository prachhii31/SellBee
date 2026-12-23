import { apiHandler } from "@/lib/api-handler";
import { verifyBoostPayment, verifySchema } from "@/features/payments/payments.service";

export const POST = apiHandler({ auth: true, body: verifySchema }, ({ userId, body }) =>
  verifyBoostPayment(userId, body),
);