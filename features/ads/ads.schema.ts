import { fieldKeys, rangeKey, unit } from "@/config/category-fields";
import { z } from "zod";
import { AD_CONDITIONS, AD_STATUSES } from "@/config/constants";
// Hard cap only: the real per-site limit (Site settings) is checked in ads.service.
import { MAX_AD_IMAGES_CEILING } from "@/features/settings/settings.types";
import { objectIdSchema, optionalNumber, pageSchema } from "@/lib/validation";

export const createAdSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(100),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(4000),
  price: z.coerce.number().min(0, "Price can't be negative").max(1_000_000_000),
  category: objectIdSchema,
  condition: z.enum(AD_CONDITIONS),
  showPhoneNumber: z.boolean().optional(),
  attributes: z.object({
    brand: z.string().trim().max(100).optional(),
    model: z.string().trim().max(100).optional(),
    year: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
    kmDriven: z.number().nonnegative().optional(),
    fuel: z.string().trim().max(100).optional(),
    engineCapacity: z.number().positive().optional(),
    owners: z.number().int().positive().optional(),
    bicycleType: z.string().trim().max(100).optional(),
    gearType: z.string().trim().max(100).optional(),
    wheelSize: z.number().positive().optional(),
    partType: z.string().trim().max(100).optional(),
    compatibleModel: z.string().trim().max(100).optional(),
    transmission: z.string().trim().max(100).optional(),
    ram: z.number().positive().optional(),
    storage: z.number().positive().optional(),
    battery: z.number().positive().optional(),
    bhk: z.number().int().nonnegative().optional(),
    bathrooms: z.number().int().nonnegative().optional(),
    area: z.number().positive().optional(),
    furnishing: z.string().trim().max(100).optional(),
    experience: z.number().nonnegative().optional(),
    jobType: z.string().trim().max(100).optional(),
    workMode: z.string().trim().max(100).optional(),
    parking: z.string().trim().max(100).optional(),
    warranty: z.string().trim().max(100).optional(),
    material: z.string().trim().max(100).optional(),
    colour: z.string().trim().max(100).optional(),
    dimensions: z.string().trim().max(100).optional(),
    size: z.string().trim().max(100).optional(),
    author: z.string().trim().max(100).optional(),
    language: z.string().trim().max(100).optional(),
    subject: z.string().trim().max(100).optional(),
    grade: z.string().trim().max(100).optional(),
    breed: z.string().trim().max(100).optional(),
    age: z.number().nonnegative().optional(),
    gender: z.string().trim().max(100).optional(),
    serviceType: z.string().trim().max(100).optional(),
    availability: z.string().trim().max(100).optional(),
    vehicleType: z.string().trim().max(100).optional(),
    propertyType: z.string().trim().max(100).optional(),
    mileage: z.number().nonnegative().optional(),
  }).optional(),
  images: z
    .array(z.string().min(1))
    .min(1, "Add at least one photo")
    .max(MAX_AD_IMAGES_CEILING, `You can add up to ${MAX_AD_IMAGES_CEILING} photos`),
  privateAddress: z.object({
    houseNumber: z.string().trim().max(60).optional(),
    street: z.string().trim().max(160).optional(),
    locality: z.string().trim().max(100).optional(),
    landmark: z.string().trim().max(100).optional(),
    district: z.string().trim().max(100).optional(),
    pin: z.string().trim().regex(/^(?:[1-9][0-9]{5})?$/, "Enter a valid six-digit PIN code").optional(),
  }).nullable().optional(),
  location: z.object({
    city: z.string().trim().min(2, "City is required"),
    state: z.string().trim().min(2, "State is required"),
  }),
});

export const updateAdSchema = createAdSchema.partial().extend({
  status: z.enum(AD_STATUSES).optional(),
});

const criteria: Record<string, z.ZodType> = {};
for (const key of fieldKeys) {
  if (unit(key) !== undefined) {
    criteria[rangeKey(key, "min")] = optionalNumber;
    criteria[rangeKey(key, "max")] = optionalNumber;
  } else {
    criteria[key] = z.union([z.string(), z.array(z.string())])
      .transform(value => typeof value === "string" ? [value] : value)
      .pipe(z.array(z.string().trim().min(1).max(100)).max(50)).optional();
  }
}

export const adFiltersSchema = z.object({
  ...criteria,
  q: z.string().trim().optional(),
  category: z.string().trim().optional(), // category slug
  state: z.string().trim().optional(),
  city: z.string().trim().optional(),
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
  condition: z.enum(AD_CONDITIONS).optional(),
  sort: z.enum(["newest", "popular", "price_asc", "price_desc"]).default("newest"),
  page: pageSchema,
});

export type CreateAdInput = z.infer<typeof createAdSchema>;
export type UpdateAdInput = z.infer<typeof updateAdSchema>;
export type AdFilters = z.infer<typeof adFiltersSchema> & Record<string, unknown>;
