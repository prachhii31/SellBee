import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema({
  ad: { type: Schema.Types.ObjectId, ref: "Ad", required: true },
  buyer: { type: Schema.Types.ObjectId, ref: "User", required: true },
  seller: { type: Schema.Types.ObjectId, ref: "User", required: true },
  sender: { type: Schema.Types.ObjectId, required: true },
  text: { type: String, maxlength: 1000 },
  offer: { type: Number, min: 1 },
  read: { type: Boolean, default: false },
}, { timestamps: true });

schema.index({ buyer: 1, _id: -1 });
schema.index({ seller: 1, _id: -1 });
schema.index({ ad: 1, buyer: 1, seller: 1, _id: -1 });

type MessageDoc = InferSchemaType<typeof schema>;
export const Message: Model<MessageDoc> = models.Message ?? model("Message", schema);
