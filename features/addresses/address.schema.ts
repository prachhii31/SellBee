import { z } from "zod";

export const addressSchema = z.object({
  street: z.string().trim().min(1, "Enter a house number and street").max(160),
  locality: z.string().trim().min(1, "Enter a locality or village").max(100),
  landmark: z.string().trim().max(100).optional(),
  city: z.string().trim().min(1, "Enter a city or town").max(100),
  district: z.string().trim().max(100).optional(),
  state: z.string().trim().min(1, "Enter a state or union territory").max(100),
  pin: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid six-digit PIN code"),
});

export const addressChange = z.strictObject({
  role: z.enum(["buyer", "seller"]),
  address: addressSchema.nullable(),
});

export type Address = z.infer<typeof addressSchema>;
export type AddressChange = z.infer<typeof addressChange>;
export type AddressBook = Partial<Record<AddressChange["role"], Address>>;
