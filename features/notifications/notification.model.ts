import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";
import { NOTIFICATION_TYPES } from "./notifications.types";

const notificationSchema = new Schema(
  {
    /** Who receives it. */
    user: { type: Types.ObjectId, ref: "User", required: true },
    /** Who caused it (commenter, person who saved). Empty for system events. */
    actor: { type: Types.ObjectId, ref: "User" },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    ad: { type: Types.ObjectId, ref: "Ad" },
    /** Short preview, e.g. the start of a comment. */
    text: { type: String, maxlength: 120 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read: 1 });

export type NotificationDoc = InferSchemaType<typeof notificationSchema>;

export const Notification: Model<NotificationDoc> =
  models.Notification ?? model<NotificationDoc>("Notification", notificationSchema);
