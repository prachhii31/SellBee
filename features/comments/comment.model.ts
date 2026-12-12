import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";

const commentSchema = new Schema(
  {
    ad: { type: Types.ObjectId, ref: "Ad", required: true },
    author: { type: Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

commentSchema.index({ ad: 1, createdAt: -1 });

export type CommentDoc = InferSchemaType<typeof commentSchema>;

export const Comment: Model<CommentDoc> = models.Comment ?? model<CommentDoc>("Comment", commentSchema);