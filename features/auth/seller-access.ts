import "server-only";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { User } from "./user.model";

export async function sellerAccess(id: string) {
  await connectDB();
  const user = await User.findOne({ _id: id, isBlocked: { $ne: true }, deletedAt: null })
    .select("sellerAccess").lean();
  return user?.sellerAccess ?? "none";
}

export async function requireSeller(id: string) {
  if (await sellerAccess(id) !== "approved") {
    throw new HttpError(403, "Seller approval required. Visit Post an ad to check your access.");
  }
}
