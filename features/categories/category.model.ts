import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    icon: { type: String, default: "AppstoreOutlined" },
    order: { type: Number, default: 0 },
    /** null = main category (Jobs). Set = sub-category (Driver → points to Jobs). */
    parent: { type: Types.ObjectId, ref: "Category", default: null, index: true },
  },
  { timestamps: true },
);

export type CategoryDoc = InferSchemaType<typeof categorySchema>;

export const Category: Model<CategoryDoc> =
  models.Category ?? model<CategoryDoc>("Category", categorySchema);
