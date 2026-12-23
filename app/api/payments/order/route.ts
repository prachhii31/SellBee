import { apiHandler } from "@/lib/api-handler";
import { createBoostOrder, createOrderSchema } from "@/features/payments/payments.service";

/** POST /api/payments/order → { orderId, amount, currency } */
export const POST = apiHandler({ auth: true, body: createOrderSchema }, ({ userId, body }) =>
  createBoostOrder(userId, body),
);