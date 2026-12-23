import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";

const paymentSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: "User", required: true, index: true },
    ad: { type: Types.ObjectId, ref: "Ad", required: true, index: true },
    plan: { type: String, required: true },
    amount: { type: Number, required: true }, // paise
    currency: { type: String, default: "INR" },
    orderId: { type: String, required: true, unique: true }, // razorpay order_...
    paymentId: { type: String },                             // razorpay pay_...
    status: { type: String, enum: ["created", "paid", "failed"], default: "created", index: true },
  },
  { timestamps: true },
);

export type PaymentDoc = InferSchemaType<typeof paymentSchema>;
export const Payment: Model<PaymentDoc> = models.Payment ?? model<PaymentDoc>("Payment", paymentSchema);