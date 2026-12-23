import { z } from "zod";

export const shareInterestSchema = z.object({
  message: z.string().trim().max(300).optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  area: z.string().trim().max(200).optional(),
  consent: z.literal(true, { error: "Please agree to share this location with the seller" }),
});
export type ShareInterestInput = z.infer<typeof shareInterestSchema>;
