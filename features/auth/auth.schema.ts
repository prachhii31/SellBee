import { z } from "zod";

/* Reusable field rules: register and profile use the SAME rules, written once. */
const nameSchema = z.string().trim().min(2, "Name is too short").max(60);

const phoneSchema = z
  .string()
  .trim()
  .regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number")
  .optional()
  .or(z.literal(""));

const passwordSchema = z.string().min(6, "Password must be at least 6 characters").max(100);

export const registerSchema = z.object({
  name: nameSchema,
  email: z.email("Enter a valid email").trim().toLowerCase(),
  phone: phoneSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

/** Email is not here on purpose: users can't change it from the profile page. */
export const updateProfileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  avatar: z.url("Invalid photo").optional().or(z.literal("")), // "" = remove photo
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
