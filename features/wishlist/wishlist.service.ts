import "server-only";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { serialize } from "@/lib/utils";
import { isObjectId } from "@/lib/validation";
import { Ad } from "@/features/ads/ad.model";
import "@/features/categories/category.model";
import "@/features/auth/user.model";
import type { AdDTO } from "@/features/ads/ads.types";
import { notify } from "@/features/notifications/notifications.service";
import { Wishlist } from "./wishlist.model";

export async function listWishlistAdIds(userId: string): Promise<string[]> {
  await connectDB();
  const rows = await Wishlist.find({ user: userId }).select("ad").lean();
  return rows.map((r) => String(r.ad));
}

export async function listWishlistAds(userId: string): Promise<AdDTO[]> {
  await connectDB();
  const rows = await Wishlist.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: "ad", match: { adminHidden: { $ne: true } },
      populate: [
        { path: "category", select: "name slug" },
        { path: "seller", select: "name avatar createdAt eliteSeller eliteSellerUntil" },
      ],
    })
    .lean();
  // Ads deleted by their seller populate as null; skip them.
  return serialize<AdDTO[]>(rows.map((r) => r.ad).filter(Boolean));
}

/** Adds the ad if missing, removes it if present. Returns the new state. */
export async function toggleWishlist(userId: string, adId: string) {
  await connectDB();
  const ad = isObjectId(adId) ? await Ad.findOne({ _id: adId, adminHidden: { $ne: true } }).select("seller").lean() : null;
  if (!ad) throw new HttpError(404, "Ad not found");

  const removed = await Wishlist.findOneAndDelete({ user: userId, ad: adId });
  if (removed) return { adId, saved: false };
  await Wishlist.create({ user: userId, ad: adId });
  await notify({ user: String(ad.seller), actor: userId, type: "wishlist", ad: adId });
  return { adId, saved: true };
}

/** Numbers for the buyer dashboard. */
export async function getBuyerStats(userId: string) {
  await connectDB();
  const adIds = await Wishlist.find({ user: userId }).distinct("ad");
  const [live, sold] = await Promise.all([
    Ad.countDocuments({ adminHidden: { $ne: true }, _id: { $in: adIds }, status: "active", expiresAt: { $gt: new Date() } }),
    Ad.countDocuments({ adminHidden: { $ne: true }, _id: { $in: adIds }, status: "sold" }),
  ]);
  return { saved: adIds.length, live, sold };
}
