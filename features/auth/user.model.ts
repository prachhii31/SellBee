import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const addressSchema = new Schema({
  street: String, locality: String, landmark: String, city: String,
  district: String, state: String, pin: String,
}, { _id: false });

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    // Not required: people who sign up with Google have no password.
    password: { type: String, select: false },
    // Google's id for this person. sparse = only users who have one are indexed, so many users can lack it.
    googleId: { type: String, unique: true, sparse: true },
    avatar: { type: String },
    buyerAddress: { type: addressSchema, select: false },
    sellerAddress: { type: addressSchema, select: false },
    savedSearches: [String],
    eliteInterest: [{ type: String, enum: ["buyer", "seller"] }],
    eliteBuyer: { type: Boolean, default: false },
    eliteSeller: { type: Boolean, default: null },
    eliteSellerUntil: { type: Date, default: null },
    isBlocked: { type: Boolean, default: false },
    sellerAccess: { type: String, enum: ["none", "pending", "approved", "denied"], default: "none" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User: Model<UserDoc> = models.User ?? model<UserDoc>("User", userSchema);
