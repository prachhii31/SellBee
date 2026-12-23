import { handleError } from "@/lib/response";
import { handleWebhook } from "@/features/payments/payments.service";

export async function POST(request: Request) {
  try {
    await handleWebhook(await request.text(), request.headers.get("x-razorpay-signature"));
    return new Response("ok");
  } catch (err) {
    return handleError(err);
  }
}