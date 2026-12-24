"use server";

import { revalidatePath } from "next/cache";
import { createAdSchema } from "@/features/ads/ads.schema";
import { Notification } from "@/features/notifications/notification.model";
import { Types } from "mongoose";
import { Ad } from "@/features/ads/ad.model";
import { Message } from "@/features/chat/message.model";
import { Interest } from "@/features/interest/interest.model";
import { Wishlist } from "@/features/wishlist/wishlist.model";
import { requireAdmin } from "./access";

export type Metric = "Saved" | "Interests" | "Chat messages" | "Listings";

export async function memberActivity(id: string, metric: Metric, page: number) {
  await requireAdmin();
  if (typeof id !== "string" || !/^[a-f\d]{24}$/.test(id) ||
      !Number.isSafeInteger(page) || page < 1 || page > 1000000) throw Error("Invalid request");

  const member = new Types.ObjectId(id);
  const size = 8;
  const skip = (page - 1) * size;
  const now = new Date();
  type Item = { ad: Types.ObjectId; date: Date; messages?: number };
  async function records(): Promise<Item[]> {
    switch (metric) {
      case "Listings":
        return (await Ad.find({ seller: member }).sort({ _id: -1 }).skip(skip).limit(size + 1)
          .select("createdAt").lean()).map(a => ({ ad: a._id, date: a.createdAt }));
      case "Saved":
        return (await Wishlist.find({ user: member }).sort({ _id: -1 }).skip(skip).limit(size + 1)
          .select("ad createdAt").lean()).map(w => ({ ad: w.ad, date: w.createdAt }));
      case "Interests":
        return (await Interest.find({ buyer: member, expiresAt: { $gt: now } })
          .sort({ updatedAt: -1, _id: -1 }).skip(skip).limit(size + 1)
          .select("ad updatedAt").lean()).map(i => ({ ad: i.ad, date: i.updatedAt }));
      case "Chat messages":
        return Message.aggregate<Item>([
          { $match: { buyer: member } },
          { $group: { _id: "$ad", ad: { $first: "$ad" }, messages: { $sum: 1 }, date: { $max: "$createdAt" } } },
          { $sort: { date: -1, _id: -1 } }, { $skip: skip }, { $limit: size + 1 },
        ]);
      default: throw Error("Unknown activity");
    }
  }
  const rows = await records();
  const ads = await Ad.find({ _id: { $in: rows.map(row => row.ad) } }).select("title status expiresAt adminHidden" + (metric === "Listings" ? " description price" : "")).lean();
  return {
    more: rows.length > size,
    items: rows.slice(0, size).map(row => {
      const ad = ads.find(a => a._id.equals(row.ad));
      return {
        id: String(row.ad), title: ad?.title ?? "Removed listing",
        details: ad && metric === "Listings" ? { description: ad.description, price: ad.price, hidden: !!ad.adminHidden } : null,
        status: !ad ? "Unavailable" : ad.adminHidden ? "Off" : ad.status === "sold" ? "Sold" : ad.expiresAt > now ? "Live" : "Expired",
        messages: row.messages,
        date: row.date?.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" }),
      };
    }),
  };
}

export async function manageAd(seller: string, id: string, action: "edit" | "hide" | "show" | "delete", form?: FormData) {
  await requireAdmin();
  if (![seller, id].every(value => typeof value === "string" && /^[a-f\d]{24}$/.test(value))) return "Invalid listing.";
  const filter = { _id: id, seller };
  if (action === "delete") {
    const removed = await Ad.findOneAndDelete(filter);
    if (!removed) return "Listing unavailable.";
    await Promise.all([
      Wishlist.deleteMany({ ad: id }), Notification.deleteMany({ ad: id }), Interest.deleteMany({ ad: id }),
    ]);
  } else {
    let fields;
    if (action === "edit") {
      if (!form?.get("price")) return "Enter an asking price.";
      const parsed = createAdSchema.pick({ title: true, description: true, price: true }).safeParse({
        title: form.get("title"), description: form.get("description"), price: form.get("price"),
      });
      if (!parsed.success) return parsed.error.issues[0].message;
      fields = parsed.data;
    } else if (action === "hide" || action === "show") {
      fields = { adminHidden: action === "hide" };
    } else return "Unknown action.";
    const result = await Ad.updateOne(filter, { $set: fields }, { runValidators: true });
    if (!result.matchedCount) return "Listing unavailable.";
  }
  revalidatePath("/");
}
