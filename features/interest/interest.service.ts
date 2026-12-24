import "server-only";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { serialize } from "@/lib/utils";
import { isObjectId } from "@/lib/validation";
import { INTEREST_TTL_HOURS } from "@/config/constants";
import { Ad } from "@/features/ads/ad.model";
import "@/features/auth/user.model"; // registers User for populate()
import { notify } from "@/features/notifications/notifications.service";
import { Interest } from "./interest.model";
import type { ShareInterestInput } from "./interest.schema";
import type { InterestDTO, MyInterest } from "./interest.types";

/** ~11 m precision: enough to find a meetup point, not a front door. */
const round = (n: number) => Math.round(n * 1e4) / 1e4;

/** Buyer tells the seller they're interested and shares a meetup pin for 24 hours. */
export async function shareInterest(adId: string, buyerId: string, input: ShareInterestInput): Promise<MyInterest> {
  if (!isObjectId(adId)) throw new HttpError(404, "Ad not found");
  await connectDB();
  const ad = await Ad.findOne({ _id: adId, adminHidden: { $ne: true } }).select("seller status expiresAt").lean();
  if (!ad || ad.status !== "active" || ad.expiresAt <= new Date()) throw new HttpError(404, "Ad not found");
  if (String(ad.seller) === buyerId) throw new HttpError(400, "This is your own ad");

  const expiresAt = new Date(Date.now() + INTEREST_TTL_HOURS * 60 * 60 * 1000);
  const doc = await Interest.findOneAndUpdate(
    { ad: adId, buyer: buyerId },
    {
      seller: ad.seller,
      message: input.message || undefined,
      location: { lat: round(input.lat), lng: round(input.lng) },
      area: input.area,
      expiresAt,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  await notify({ user: String(ad.seller), actor: buyerId, type: "interest", ad: adId, text: input.message });
  return { _id: String(doc._id), expiresAt: expiresAt.toISOString() };
}

/** Interested buyers on my ads whose share hasn't expired yet. */
export async function listInterestsForSeller(sellerId: string): Promise<InterestDTO[]> {
  await connectDB();
  const rows = await Interest.find({ seller: sellerId, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .populate("ad", "title images")
    .populate("buyer", "name avatar phone")
    .lean();
  return serialize<InterestDTO[]>(rows);
}

/** The buyer withdraws their share, or the seller dismisses it. */
export async function deleteInterest(id: string, userId: string) {
  if (!isObjectId(id)) throw new HttpError(404, "Not found");
  await connectDB();
  const res = await Interest.deleteOne({ _id: id, $or: [{ buyer: userId }, { seller: userId }] });
  if (!res.deletedCount) throw new HttpError(404, "Not found");
  return { _id: id };
}

/** Lets the ad page show "Withdraw" if this buyer already shared. */
export async function getMyInterest(adId: string, buyerId: string): Promise<MyInterest | null> {
  if (!isObjectId(adId)) return null;
  await connectDB();
  const row = await Interest.findOne({ ad: adId, buyer: buyerId, expiresAt: { $gt: new Date() } })
    .select("_id expiresAt")
    .lean();
  return row ? { _id: String(row._id), expiresAt: row.expiresAt.toISOString() } : null;
}
