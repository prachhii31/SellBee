import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";

const interestSchema = new Schema(
  {
    ad: { type: Types.ObjectId, ref: "Ad", required: true },
    buyer: { type: Types.ObjectId, ref: "User", required: true },
    seller: { type: Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, trim: true, maxlength: 300 },
    /** Where the buyer chose to put the pin (not necessarily where they are). */
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    /** Human-readable area, e.g. "Andheri West, Mumbai". */
    area: { type: String, maxlength: 200 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

// One active share per buyer per ad (sharing again replaces it).
interestSchema.index({ ad: 1, buyer: 1 }, { unique: true });
// MongoDB deletes the document by itself once expiresAt has passed.
interestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type InterestDoc = InferSchemaType<typeof interestSchema>;
export const Interest: Model<InterestDoc> = models.Interest ?? model<InterestDoc>("Interest", interestSchema);
