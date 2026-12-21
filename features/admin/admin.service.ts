import "server-only";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { getSessionUserId } from "@/lib/session";
import { serialize } from "@/lib/utils";
import { isObjectId } from "@/lib/validation";
import { User } from "@/features/auth/user.model";
import { Ad } from "@/features/ads/ad.model";
import { Wishlist } from "@/features/wishlist/wishlist.model";
import { Notification } from "@/features/notifications/notification.model";
import { logAdminAction } from "./audit.service";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Throws 401/403 unless the signed-in user is an admin. Returns their id. */
export async function requireAdmin() {
  const userId = await getSessionUserId();
  if (!userId) throw new HttpError(401, "Please log in to continue");
  await connectDB();
  const me = await User.findById(userId).select("role").lean();
  if (me?.role !== "admin") throw new HttpError(403, "Admins only");
  return userId;
}

export async function getAdminStats() {
  await connectDB();
  const [users, sellerIds, ads, activeAds, soldAds, blocked] = await Promise.all([
    User.countDocuments(),
    Ad.distinct("seller"),
    Ad.countDocuments(),
    Ad.countDocuments({ status: "active" }),
    Ad.countDocuments({ status: "sold" }),
    User.countDocuments({ isBlocked: true }),
  ]);
  return { users, sellers: sellerIds.length, buyers: users - sellerIds.length, ads, activeAds, soldAds, blocked };
}

export type AdminUser = {
  id: string; name: string; email: string; phone?: string; avatar?: string;
  role: string; isBlocked: boolean; adsCount: number; createdAt: string;
};

export async function listUsers(type: "all" | "buyer" | "seller", q?: string): Promise<AdminUser[]> {
  await connectDB();
  const counts = await Ad.aggregate<{ _id: unknown; count: number }>([
    { $group: { _id: "$seller", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const sellerIds = counts.map((c) => c._id);

  const filter: Record<string, unknown> = {};
  if (type === "seller") filter._id = { $in: sellerIds };
  if (type === "buyer") filter._id = { $nin: sellerIds };
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: "i" };
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  return users.map((u) => ({
    id: String(u._id),
    name: u.name,
    email: u.email,
    phone: u.phone ?? undefined,
    avatar: u.avatar ?? undefined,
    role: u.role ?? "user",
    isBlocked: !!u.isBlocked,
    adsCount: countMap.get(String(u._id)) ?? 0,
    createdAt: u.createdAt.toISOString(),
  }));
}

/** One user's details for the admin detail pages. */
export async function getAdminUser(id: string): Promise<AdminUser | null> {
  if (!isObjectId(id)) return null;
  await connectDB();
  const [u, adsCount] = await Promise.all([User.findById(id).lean(), Ad.countDocuments({ seller: id })]);
  if (!u) return null;
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    phone: u.phone ?? undefined,
    avatar: u.avatar ?? undefined,
    role: u.role ?? "user",
    isBlocked: !!u.isBlocked,
    adsCount,
    createdAt: u.createdAt.toISOString(),
  };
}

export async function updateUser(adminId: string, id: string, changes: { isBlocked?: boolean; role?: "user" | "admin" }) {
  if (id === adminId) throw new HttpError(400, "You can't change your own account here");
  await connectDB();
  const user = await User.findByIdAndUpdate(id, changes, { new: true }).lean();
  if (!user) throw new HttpError(404, "User not found");

  const action =
    changes.isBlocked !== undefined
      ? changes.isBlocked ? "user.block" : "user.unblock"
      : changes.role === "admin" ? "user.make_admin" : "user.remove_admin";
  await logAdminAction(adminId, action, { type: "user", id, label: user.name });
  return { id };
}

export async function deleteUser(adminId: string, id: string) {
  if (id === adminId) throw new HttpError(400, "You can't delete yourself");
  await connectDB();
  const user = await User.findById(id).select("name email").lean();
  if (!user) throw new HttpError(404, "User not found");

  const adIds = await Ad.find({ seller: id }).distinct("_id");
  await Promise.all([
    Ad.deleteMany({ seller: id }),
    Wishlist.deleteMany({ $or: [{ user: id }, { ad: { $in: adIds } }] }),
    Notification.deleteMany({ $or: [{ user: id }, { actor: id }, { ad: { $in: adIds } }] }),
    User.findByIdAndDelete(id),
  ]);
  await logAdminAction(adminId, "user.delete", { type: "user", id, label: user.name }, {
    email: user.email,
    adsDeleted: adIds.length,
  });
  return { id };
}

export type AdminAd = {
  _id: string; title: string; price: number; status: string; views: number; images: string[];
  createdAt: string; expiresAt?: string;
  seller?: { _id: string; name: string; email: string };
  category?: { _id: string; name: string };
};

export async function listAllAds(q?: string, status?: string): Promise<AdminAd[]> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) filter.title = { $regex: escapeRegex(q), $options: "i" };
  const ads = await Ad.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("seller", "name email")
    .populate("category", "name")
    .lean();
  return serialize<AdminAd[]>(ads);
}

export async function setAdStatus(adminId: string, id: string, status: "active" | "sold") {
  await connectDB();
  const ad = await Ad.findByIdAndUpdate(id, { status }, { new: true }).lean();
  if (!ad) throw new HttpError(404, "Ad not found");
  await logAdminAction(adminId, "ad.status", { type: "ad", id, label: ad.title }, { status });
  return { _id: id, status };
}

export async function adminDeleteAd(adminId: string, id: string) {
  await connectDB();
  const ad = await Ad.findByIdAndDelete(id);
  if (!ad) throw new HttpError(404, "Ad not found");
  await Promise.all([Wishlist.deleteMany({ ad: id }), Notification.deleteMany({ ad: id })]);
  await logAdminAction(adminId, "ad.delete", { type: "ad", id, label: ad.title });
  return { _id: id };
}