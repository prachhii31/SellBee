import "server-only";
import crypto from "node:crypto";
import Razorpay from "razorpay";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { BOOST_PLANS, type BoostPlanId } from "@/config/constants";
import { Ad } from "@/features/ads/ad.model";
import { Payment } from "./payment.model";

export const createOrderSchema = z.object({
  adId: z.string().min(1),
  plan: z.enum(Object.keys(BOOST_PLANS) as [BoostPlanId, ...BoostPlanId[]]),
});
export const verifySchema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
});

function client() {
  const { RAZORPAY_KEY_ID: key_id, RAZORPAY_KEY_SECRET: key_secret } = process.env;
  if (!key_id || !key_secret) throw new Error("Razorpay keys are not set. Add them to .env.local");
  return new Razorpay({ key_id, key_secret });
}

/** Constant-time compare of an HMAC-SHA256 signature. */
function signatureMatches(payload: string, signature: string, secret: string) {
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Step 1: seller asks to boost their ad → create a Razorpay order. */
export async function createBoostOrder(userId: string, input: z.infer<typeof createOrderSchema>) {
  await connectDB();
  const ad = await Ad.findOne({ _id: input.adId, adminHidden: { $ne: true } }).select("seller status expiresAt").lean();
  if (!ad || String(ad.seller) !== userId) throw new HttpError(404, "Ad not found");
  if (ad.status !== "active" || ad.expiresAt <= new Date()) {
    throw new HttpError(400, "Only live ads can be boosted");
  }

  const plan = BOOST_PLANS[input.plan];
  const order = await client().orders.create({
    amount: plan.amount,
    currency: "INR",
    receipt: `boost_${Date.now()}`, // max 40 chars
    notes: { adId: input.adId, userId, plan: input.plan },
  });

  await Payment.create({
    user: userId, ad: input.adId, plan: input.plan,
    amount: plan.amount, orderId: order.id,
  });

  return { orderId: order.id, amount: plan.amount, currency: "INR", planLabel: plan.label };
}

/**
 * Marks the order paid and extends the ad's featured period.
 * Safe to call twice (verify + webhook): only the call that flips created→paid applies the boost.
 */
async function markPaid(orderId: string, paymentId: string) {
  await connectDB();
  const payment = await Payment.findOneAndUpdate(
    { orderId, status: "created" },
    { status: "paid", paymentId },
    { new: true },
  );
  if (!payment) return Payment.findOne({ orderId }).lean(); // already processed

  const { days } = BOOST_PLANS[payment.plan as BoostPlanId];
  const ad = await Ad.findById(payment.ad);
  if (ad) {
    // Stack on top of an existing boost instead of overwriting it.
    const start = ad.featuredUntil && ad.featuredUntil > new Date() ? ad.featuredUntil : new Date();
    ad.featuredUntil = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
    await ad.save();
  }
  return payment;
}

/** Step 2: browser sends back what Razorpay gave it → check the signature. */
export async function verifyBoostPayment(userId: string, input: z.infer<typeof verifySchema>) {
  const ok = signatureMatches(
    `${input.razorpay_order_id}|${input.razorpay_payment_id}`,
    input.razorpay_signature,
    process.env.RAZORPAY_KEY_SECRET!,
  );
  if (!ok) throw new HttpError(400, "Payment verification failed");

  await connectDB();
  const owned = await Payment.exists({ orderId: input.razorpay_order_id, user: userId });
  if (!owned) throw new HttpError(404, "Order not found");

  const payment = await markPaid(input.razorpay_order_id, input.razorpay_payment_id);
  const ad = payment ? await Ad.findById(payment.ad).select("featuredUntil").lean() : null;
  return { paid: true, featuredUntil: ad?.featuredUntil?.toISOString() ?? null };
}

/** Step 3 (backup): Razorpay calls us server-to-server. */
export async function handleWebhook(rawBody: string, signature: string | null) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature || !signatureMatches(rawBody, signature, secret)) {
    throw new HttpError(400, "Invalid webhook signature");
  }
  const event = JSON.parse(rawBody);
  if (event.event === "order.paid") {
    await markPaid(event.payload.order.entity.id, event.payload.payment.entity.id);
  } else if (event.event === "payment.failed") {
    await connectDB();
    await Payment.updateOne(
      { orderId: event.payload.payment.entity.order_id, status: "created" },
      { status: "failed" },
    );
  }
}