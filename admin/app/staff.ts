import "server-only";
import mongoose from "mongoose";
import { User } from "@/features/auth/user.model";

export function profiles() {
  return mongoose.connection.collection<{ _id: string; name: string }>("admin_profiles");
}

export async function staffInfo() {
  const filter = { sellerAccess: "pending" as const, deletedAt: null };
  const [profile, count, pending] = await Promise.all([
    profiles().findOne({ _id: "staff" }),
    User.countDocuments(filter),
    User.find(filter).select("name email").sort({ updatedAt: -1 }).limit(5).lean(),
  ]);
  return {
    name: profile?.name ?? "Admin",
    count,
    pending: pending.map(member => ({ id: String(member._id), name: member.name, email: member.email.startsWith("removed:") ? "" : member.email })),
  };
}

export type StaffInfo = Awaited<ReturnType<typeof staffInfo>>;
