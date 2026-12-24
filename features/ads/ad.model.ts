import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";
import { AD_CONDITIONS, AD_STATUSES } from "@/config/constants";
import { getExpiryDate } from "./ads.utils";

const adSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    price: { type: Number, required: true, min: 0 },
    category: { type: Types.ObjectId, ref: "Category", required: true, index: true },
    images: { type: [String], default: [] },
    condition: { type: String, enum: AD_CONDITIONS, default: "used" },
    attributes: {
  // Motorcycles and Scooters
      brand: String,
      model: String,
      year: Number,
      kmDriven: Number,
      fuel: String,
      engineCapacity: Number,
      owners: Number,

  // Bicycles
      bicycleType: String,
      gearType: String,
      wheelSize: Number,

  // Spare Parts
      partType: String,
      compatibleModel: String,

  // Cars
      transmission: String,

  // Mobiles
      ram: Number,
      storage: Number,
      battery: Number,

  // Properties
      bhk: Number,
      bathrooms: Number,
      area: Number,
      furnishing: String,

  // Jobs
      experience: Number,
      jobType: String,
      workMode: String,
      parking: String,
      warranty: String,
      material: String,
      colour: String,
      dimensions: String,
      size: String,
      author: String,
      language: String,
      subject: String,
      grade: String,
      breed: String,
      age: Number,
      gender: String,
      serviceType: String,
      availability: String,
      vehicleType: String,
      propertyType: String,
      mileage: Number,
    },

    privateAddress: {
      type: new Schema({
        houseNumber: String, street: String, locality: String,
        landmark: String, district: String, pin: String,
      }, { _id: false }),
      select: false,
    },
    location: {
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
    },
    seller: { type: Types.ObjectId, ref: "User", required: true, index: true },
    showPhoneNumber: { type: Boolean, default: false },
    status: { type: String, enum: AD_STATUSES, default: "active", index: true },
    views: { type: Number, default: 0 },
    // A function, so every new ad gets its own "now + 30 days" (not one date fixed at server start).
    expiresAt: { type: Date, default: () => getExpiryDate(), index: true },
    adminHidden: { type: Boolean, default: false },
    featuredUntil: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

adSchema.index({ status: 1, createdAt: -1 });
adSchema.index({ category: 1, status: 1, expiresAt: 1 });
adSchema.index({ "location.city": 1 });
adSchema.index({ title: "text", description: "text" });

export type AdDoc = InferSchemaType<typeof adSchema>;

export const Ad: Model<AdDoc> = models.Ad ?? model<AdDoc>("Ad", adSchema);
