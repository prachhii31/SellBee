import "server-only";
import type { PipelineStage } from "mongoose";
import { User } from "@/features/auth/user.model";
import { Ad } from "@/features/ads/ad.model";
import { Message } from "@/features/chat/message.model";
import { Interest } from "@/features/interest/interest.model";
import { Wishlist } from "@/features/wishlist/wishlist.model";

type Member = {
  _id: string; name: string; email: string; isBlocked: boolean; phone?: string; eliteBuyer?: boolean; eliteSeller?: boolean | null; eliteSellerUntil?: Date; sellerAccess?: string;
  ads: number; chats: number; saves: number; interests: number;
};
type Directory = {
  totals: { buyers: number; sellers: number; members: number }[];
  rows: Member[];
  matches: { count: number }[];
};

export function directory(tab: string, q: string, skip: number) {
  const counts = [
    [Ad.collection.name, "seller", "ads"],
    [Message.collection.name, "buyer", "chats"],
    [Wishlist.collection.name, "user", "saves"],
    [Interest.collection.name, "buyer", "interests"],
  ];
  const lookups: PipelineStage.Lookup[] = counts.map(([from, foreignField, as]) => ({
    $lookup: {
      from, foreignField, localField: "_id", as,
      pipeline: [
        ...(as === "interests" ? [{ $match: { expiresAt: { $gt: new Date() } } }] : []),
        { $count: "n" },
      ],
    },
  }));
  const search = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const match = {
    ...(tab === "Buyers" && { buyer: true }),
    ...(tab === "Sellers" && { seller: true }),
    ...(tab === "Requests" && { sellerAccess: "pending" }),
    ...(tab === "Blocked" && { isBlocked: true }),
    ...(tab === "Deleted" ? { deletedAt: { $ne: null } } : { deletedAt: null }),
    ...(q && { $or: [{ name: search }, { email: search }] }),
  };
  return User.aggregate<Directory>([
    { $project: { createdAt: 1, name: 1, email: 1, phone: 1, eliteBuyer: 1, eliteSeller: 1, eliteSellerUntil: 1, sellerAccess: 1, deletedAt: 1, isBlocked: 1 } },
    ...lookups,
    { $set: { email: { $cond: [{ $regexMatch: { input: "$email", regex: "^removed:" } }, "", "$email"] } } },
    { $set: Object.fromEntries(counts.map(([, , key]) =>
      [key, { $ifNull: [{ $arrayElemAt: ["$" + key + ".n", 0] }, 0] }])) },
    { $set: { seller: { $or: [{ $gt: ["$ads", 0] }, { $in: ["$sellerAccess", ["approved", "pending", "denied"]] }] }, buyer: { $gt: [{ $add: ["$chats", "$saves", "$interests"] }, 0] } } },
    { $facet: {
      totals: [{ $match: { deletedAt: null } }, { $group: {
        _id: null, members: { $sum: 1 },
        buyers: { $sum: { $cond: ["$buyer", 1, 0] } },
        sellers: { $sum: { $cond: ["$seller", 1, 0] } },
      } }],
      rows: [{ $match: match }, { $sort: { createdAt: -1, _id: -1 } }, { $skip: skip }, { $limit: 10 }],
      matches: [{ $match: match }, { $count: "count" }],
    } },
  ]);
}

const day = 86400000;
const offset = 5.5 * 3600000;
export async function overview(days: number) {
  const now = new Date();
  const start = Math.floor((+now + offset) / day) * day - offset - (days - 1) * day;
  const daily: PipelineStage[] = [
    { $match: { createdAt: { $gte: new Date(start), $lte: now } } },
    { $group: { _id: { $floor: { $divide: [{ $subtract: ["$createdAt", new Date(start)] }, day] } }, n: { $sum: 1 } } },
  ];
  type Point = { _id: number; n: number };
  const [ads, messages, live, sold, total, top] = await Promise.all([
    Ad.aggregate<Point>(daily), Message.aggregate<Point>(daily),
    Ad.countDocuments({ adminHidden: { $ne: true }, status: "active", expiresAt: { $gt: now } }),
    Ad.countDocuments({ adminHidden: { $ne: true }, status: "sold" }), Ad.countDocuments({ adminHidden: { $ne: true } }),
    Ad.find({ adminHidden: { $ne: true } }).sort({ views: -1, _id: -1 }).limit(5).select("title views status expiresAt price location").lean(),
  ]);
  const series = Array.from({ length: days }, (_, i) => ({
    label: new Date(start + i * day).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }),
    ads: ads.find(p => p._id === i)?.n ?? 0,
    messages: messages.find(p => p._id === i)?.n ?? 0,
  }));
  return { series, live, sold, total, top, now };
}
