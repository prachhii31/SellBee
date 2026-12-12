import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";
import { AD_CONDITIONS, AD_STATUSES } from "@/config/constants";

const adSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    price: { type: Number, required: true, min: 0 },
    category: { type: Types.ObjectId, ref: "Category", required: true, index: true },
    images: { type: [String], default: [] },
    condition: { type: String, enum: AD_CONDITIONS, default: "used" },
    location: {
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
    },
    seller: { type: Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: AD_STATUSES, default: "active", index: true },
    views: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

adSchema.index({ status: 1, createdAt: -1 });
adSchema.index({ "location.city": 1 });
adSchema.index({ title: "text", description: "text" });

export type AdDoc = InferSchemaType<typeof adSchema>;

export const Ad: Model<AdDoc> = models.Ad ?? model<AdDoc>("Ad", adSchema);
