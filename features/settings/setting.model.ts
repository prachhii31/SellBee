import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// One document (key: "site") holds all settings. Defaults live in DEFAULT_SETTINGS.
const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    siteName: String,
    contactEmail: String,
    contactPhone: String,
    announcement: String,
    maintenanceMode: Boolean,
    maintenanceMessage: String,
    adExpiryDays: Number,
    maxAdImages: Number,
    requireAdApproval: Boolean,
    maxAdsPerDay: Number,
    bannedWords: { type: [String], default: undefined },
    premiumPrice: Number,
  },
  { timestamps: true },
);

export type SettingDoc = InferSchemaType<typeof settingSchema>;

export const Setting: Model<SettingDoc> = models.Setting ?? model<SettingDoc>("Setting", settingSchema);