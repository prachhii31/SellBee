import { z } from "zod";
import { AD_CONDITIONS, AD_STATUSES, MAX_AD_IMAGES } from "@/config/constants";
import { objectIdSchema, optionalNumber, pageSchema } from "@/lib/validation";

export const createAdSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(100),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(4000),
  price: z.coerce.number().min(0, "Price can't be negative").max(1_000_000_000),
  category: objectIdSchema,
  condition: z.enum(AD_CONDITIONS),
  images: z
    .array(z.string().min(1))
    .min(1, "Add at least one photo")
    .max(MAX_AD_IMAGES, `You can add up to ${MAX_AD_IMAGES} photos`),
  location: z.object({
    city: z.string().trim().min(2, "City is required"),
    state: z.string().trim().min(2, "State is required"),
  }),
});

export const updateAdSchema = createAdSchema.partial().extend({
  status: z.enum(AD_STATUSES).optional(),
});

export const adFiltersSchema = z.object({
  q: z.string().trim().optional(),
  category: z.string().trim().optional(), // category slug
  city: z.string().trim().optional(),
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
  condition: z.enum(AD_CONDITIONS).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  page: pageSchema,
});

export type CreateAdInput = z.infer<typeof createAdSchema>;
export type UpdateAdInput = z.infer<typeof updateAdSchema>;
export type AdFilters = z.infer<typeof adFiltersSchema>;
