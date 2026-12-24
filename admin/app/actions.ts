"use server";
import { profiles, staffInfo } from "./staff";
import { registerSchema, updateProfileSchema } from "@/features/auth/auth.schema";
import { notFound } from "next/navigation";
import { User } from "@/features/auth/user.model";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { cookieName, credentials, requireAdmin } from "./access";

export async function signIn(form: FormData) {
  const { key, secret } = credentials();
  const value = form.get("key");
  if (typeof value !== "string" || Buffer.byteLength(value) !== Buffer.byteLength(key)
      || !timingSafeEqual(Buffer.from(value), Buffer.from(key))) redirect("/login?invalid=1");

  const maxAge = 4 * 3600;
  const token = jwt.sign({}, secret, { audience: "sellbee-admin", subject: "staff", expiresIn: maxAge });
  (await cookies()).set(cookieName, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge,
  });
  redirect("/");
}

export async function signOut() {
  (await cookies()).delete(cookieName);
  redirect("/login");
}

type Change = "approve" | "deny" | "block" | "unblock" | "delete" | "restore" | "edit";

export async function changeMember(id: string, change: Change, form?: FormData) {
  await requireAdmin();
  if (typeof id !== "string" || !/^[a-f\d]{24}$/.test(id)) notFound();
  const filter = { _id: id, deletedAt: change === "restore" ? { $ne: null } : null };
  let fields;
  let removePhone = false;
  switch (change) {
    case "edit": {
      const parsed = updateProfileSchema.pick({ name: true, phone: true }).safeParse({
        name: form?.get("name"), phone: form?.get("phone"),
      });
      if (!parsed.success) return parsed.error.issues[0].message;
      const raw = form?.get("email");
      if (typeof raw !== "string" || !form) return "Missing email field.";
      const email = raw.trim().toLowerCase();
      if (email && !registerSchema.shape.email.safeParse(email).success) return "Enter a valid email address.";
      const previous = await User.findOne(filter).select("email phone").lean();
      if (!previous) return "Member unavailable.";
      const oldEmail = previous.email.startsWith("removed:") ? "" : previous.email;
      if (oldEmail !== form.get("previousEmail") || (previous.phone ?? "") !== form.get("previousPhone"))
        return "Contact details changed. Refresh before editing.";
      removePhone = !parsed.data.phone;
      // A unique non-address keeps the existing unique index and cannot pass login validation.
      fields = {
        name: parsed.data.name, email: email || "removed:" + id,
        ...(removePhone ? {} : { phone: parsed.data.phone }),
        ...(form.has("buyerChanged") ? { eliteBuyer: form.has("buyer") } : {}),
        ...(form.has("sellerChanged") ? { eliteSeller: form.has("seller") } : {}),
      };
      break;
    }
    case "approve":
    case "deny":
      fields = { sellerAccess: change === "approve" ? "approved" : "denied" };
      break;
    case "block":
    case "unblock":
      fields = { isBlocked: change === "block" };
      break;
    case "delete":
      fields = { deletedAt: new Date(), isBlocked: true, sellerAccess: "none" };
      break;
    case "restore":
      fields = { deletedAt: null };
      break;
    default: notFound();
  }
  const result = await User.updateOne(
    change === "approve" ? { ...filter, isBlocked: { $ne: true } } : filter,
    { $set: fields, ...(removePhone ? { $unset: { phone: 1 } } : {}) }, { runValidators: true },
  ).catch((error: unknown) => {
    if (error instanceof Error && "code" in error && error.code === 11000) return null;
    throw error;
  });
  if (!result) return "This email is already used by another account.";
  revalidatePath("/");
  if (!result.matchedCount) return "Account unavailable or blocked. Refresh and try again.";
}

export async function checkStaff() {
  await requireAdmin();
  return staffInfo();
}

export async function saveStaffName(value: string) {
  await requireAdmin();
  const name = updateProfileSchema.shape.name.safeParse(value);
  if (!name.success) return "Use a name with 2 to 60 characters.";
  await profiles().updateOne({ _id: "staff" }, { $set: { name: name.data } }, { upsert: true });
  revalidatePath("/");
}
