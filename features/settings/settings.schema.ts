import { z } from "zod";
import { MAX_AD_IMAGES_CEILING } from "./settings.types";

export const updateSettingsSchema = z
  .object({
    siteName: z.string().trim().min(2, "Site name is too short").max(60),
    contactEmail: z.union([z.email("Enter a valid email"), z.literal("")]),
    contactPhone: z.string().trim().max(20),
    announcement: z.string().trim().max(200),
    maintenanceMode: z.boolean(),
    maintenanceMessage: z.string().trim().max(300),
    adExpiryDays: z.number().int().min(1).max(365),
    maxAdImages: z.number().int().min(1).max(MAX_AD_IMAGES_CEILING),
    requireAdApproval: z.boolean(),
    maxAdsPerDay: z.number().int().min(1).max(1000),
    bannedWords: z.array(z.string().trim().toLowerCase().min(1).max(40)).max(500),
    premiumPrice: z.number().int().min(1).max(100000),
  })
  .partial();

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;