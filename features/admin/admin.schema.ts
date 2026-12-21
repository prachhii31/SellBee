import { z } from "zod";
import { AD_STATUSES, USER_ROLES } from "@/config/constants";

export const listUsersQuery = z.object({
  type: z.enum(["all", "buyer", "seller"]).default("all"),
  q: z.string().trim().optional(),
});
export const updateUserSchema = z.object({
  isBlocked: z.boolean().optional(),
  role: z.enum(USER_ROLES).optional(),
});
export const listAdsQuery = z.object({
  q: z.string().trim().optional(),
  status: z.enum(AD_STATUSES).optional(),
});
export const adStatusSchema = z.object({ status: z.enum(AD_STATUSES) });