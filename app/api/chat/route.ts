import { Types } from "mongoose";
import { z } from "zod";
import { apiHandler } from "@/lib/api-handler";
import { HttpError } from "@/lib/response";
import { connectDB } from "@/lib/db";
import { objectIdSchema } from "@/lib/validation";
import { Ad } from "@/features/ads/ad.model";
import { User } from "@/features/auth/user.model";
import { Message } from "@/features/chat/message.model";
import type { Summary, Thread } from "@/features/chat/chat.types";

const address = z.object({ ad: objectIdSchema, buyer: objectIdSchema.optional() });
const query = address.partial().extend({ listing: objectIdSchema.optional(), unread: z.literal("1").optional(), before: objectIdSchema.optional() });
const body = address.extend({
  text: z.string().trim().min(1).max(1000).optional(),
  offer: z.number().int().positive().max(999999999).optional(),
}).refine(v => !!v.text !== !!v.offer, "Enter a message or offer");

async function viewer(id: string) {
  await connectDB();
  const user = await User.findOne({ _id: id, isBlocked: { $ne: true } }).select("_id").lean();
  if (!user) throw new HttpError(403, "Account unavailable");
  return user._id;
}

async function conversation(id: string, adId: string, buyerId?: string) {
  const me = await viewer(id);
  const ad = await Ad.findOne({ _id: adId, adminHidden: { $ne: true } }).select("title price seller status expiresAt").lean();
  if (!ad) throw new HttpError(404, "Listing unavailable");
  const seller = ad.seller;
  const owner = seller.equals(me);
  const buyer = buyerId ? new Types.ObjectId(buyerId) : me;
  if (buyer.equals(seller) || (!owner && !buyer.equals(me))) {
    throw new HttpError(403, "Choose a conversation from your inbox");
  }
  const filter = { ad: ad._id, seller, buyer };
  const active = ad.status === "active" && (!ad.expiresAt || ad.expiresAt > new Date());
  if ((owner || !active) && !(await Message.exists(filter))) {
    throw new HttpError(404, "Conversation unavailable");
  }
  const other = await User.findById(owner ? buyer : seller).select("name isBlocked").lean();
  if (!other) throw new HttpError(404, "Account unavailable");
  return { filter, me, ad, name: other.name, active: active && !other.isBlocked };
}

async function inbox(id: string, listing?: string): Promise<Summary[]> {
  const me = await viewer(id);
  const rows = await Message.aggregate([
    { $match: { ...(listing ? { ad: new Types.ObjectId(listing) } : {}), $or: [{ buyer: me }, { seller: me }] } },
    { $sort: { _id: -1 } },
    { $group: {
      _id: { ad: "$ad", buyer: "$buyer", seller: "$seller" },
      latest: { $first: "$$ROOT" },
      unread: { $sum: { $cond: [{ $and: [{ $ne: ["$sender", me] }, { $eq: ["$read", false] }] }, 1, 0] } },
    } },
    { $sort: { "latest._id": -1 } },
    { $limit: 100 },
  ]);
  const [ads, users] = await Promise.all([
    Ad.find({ _id: { $in: rows.map(r => r._id.ad) } }).select("title").lean(),
    User.find({ _id: { $in: rows.map(r => me.equals(r._id.buyer) ? r._id.seller : r._id.buyer) } }).select("name").lean(),
  ]);
  return rows.flatMap(({ _id, latest, unread }) => {
    const ad = ads.find(a => a._id.equals(_id.ad));
    const other = me.equals(_id.buyer) ? _id.seller : _id.buyer;
    if (!ad) return [];
    return [{
      ad: String(ad._id), title: ad.title, buyer: String(_id.buyer), unread,
      name: users.find(u => u._id.equals(other))?.name ?? "Unavailable user",
      text: latest.text, offer: latest.offer,
    }];
  });
}

export const GET = apiHandler({ auth: true, query }, async ({ userId, query }) => {
  if (query.unread) {
    const me = await viewer(userId);
    const [result] = await Message.aggregate([
      { $match: { $or: [{ buyer: me }, { seller: me }], sender: { $ne: me }, read: false } },
      { $lookup: { from: Ad.collection.name, localField: "ad", foreignField: "_id", as: "listing" } },
      { $match: { "listing.0": { $exists: true } } },
      { $count: "count" },
    ]);
    return result?.count ?? 0;
  }
  if (!query.ad) return inbox(userId, query.listing);
  const { filter, me, ad, name, active } = await conversation(userId, query.ad, query.buyer);
  const rows = await Message.find({
    ...filter, ...(query.before ? { _id: { $lt: query.before } } : {}),
  }).sort({ _id: -1 }).limit(51).lean();
  return {
    ad: String(ad._id), title: ad.title, price: ad.price, buyer: String(filter.buyer), name, active,
    more: rows.length > 50,
    messages: rows.slice(0, 50).reverse().map(m => ({
      id: String(m._id), mine: me.equals(m.sender), text: m.text ?? undefined, offer: m.offer ?? undefined,
      time: m.createdAt.toISOString(), read: m.read,
    })),
  } satisfies Thread;
});

export const POST = apiHandler({ auth: true, body }, async ({ userId, body }) => {
  const { filter, me, active } = await conversation(userId, body.ad, body.buyer);
  if (!active) throw new HttpError(409, "This conversation is closed");
  const message = await Message.create({ ...filter, sender: me, text: body.text, offer: body.offer });
  return { id: String(message._id) };
});

export const PATCH = apiHandler({ auth: true, body: address.extend({ through: objectIdSchema }) }, async ({ userId, body }) => {
  const { filter, me } = await conversation(userId, body.ad, body.buyer);
  await Message.updateMany({ ...filter, sender: { $ne: me }, read: false, _id: { $lte: body.through } }, { read: true });
  return null;
});
