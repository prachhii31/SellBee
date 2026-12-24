import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";

export const cookieName = "sellbee_staff";
export function credentials() {
  const key = process.env.ADMIN_ACCESS_KEY;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!key || key.length < 32 || !secret || secret.length < 32 || secret === key) {
    throw new Error("Configure independent admin credentials in the admin environment.");
  }
  return { key, secret };
}

export async function requireAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) redirect("/login");
  const { secret } = credentials();
  try {
    jwt.verify(token, secret, { algorithms: ["HS256"], audience: "sellbee-admin", subject: "staff" });
  } catch {
    redirect("/login");
  }
  await connectDB();
}
