import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { USER_ROLES } from "@/config/constants";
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
    role: { type: String, enum: USER_ROLES, default: "user" },
    savedSearches: [String],
    eliteInterest: [{ type: String, enum: ["buyer", "seller"] }],
    eliteSellerUntil: { type: Date, default: null },
    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User: Model<UserDoc> = models.User ?? model<UserDoc>("User", userSchema);
