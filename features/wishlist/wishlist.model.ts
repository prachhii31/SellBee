import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";

const wishlistSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: "User", required: true },
    ad: { type: Types.ObjectId, ref: "Ad", required: true },
  },
  { timestamps: true },
);

wishlistSchema.index({ user: 1, ad: 1 }, { unique: true });

export type WishlistDoc = InferSchemaType<typeof wishlistSchema>;

export const Wishlist: Model<WishlistDoc> =
  models.Wishlist ?? model<WishlistDoc>("Wishlist", wishlistSchema);
