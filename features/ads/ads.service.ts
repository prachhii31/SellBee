import "server-only";
import type { QueryFilter, SortOrder } from "mongoose";
import { connectDB } from "@/lib/db";
import { emptyPage, paginate } from "@/lib/paginate";
import { HttpError } from "@/lib/response";
import { serialize } from "@/lib/utils";
import { isObjectId } from "@/lib/validation";
import { ADS_PAGE_SIZE } from "@/config/constants";
import { Category } from "@/features/categories/category.model";
import "@/features/auth/user.model"; // registers the User model for populate()
import { Comment } from "@/features/comments/comment.model";
import { Notification } from "@/features/notifications/notification.model";
import { notify } from "@/features/notifications/notifications.service";
import { Wishlist } from "@/features/wishlist/wishlist.model";
import { Ad, type AdDoc } from "./ad.model";
import type { AdFilters, CreateAdInput, UpdateAdInput } from "./ads.schema";
import type { AdDTO, Paginated } from "./ads.types";

/** Same populate config everywhere an ad is shown. */
const AD_POPULATE = [
  { path: "category", select: "name slug" },
  { path: "seller", select: "name phone avatar createdAt" },
];

const SORTS: Record<AdFilters["sort"], Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function buildFilter(filters: AdFilters): Promise<QueryFilter<AdDoc> | null> {
  const filter: QueryFilter<AdDoc> = { status: "active" };

  if (filters.q) {
    const rx = new RegExp(escapeRegex(filters.q), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }
  if (filters.category) {
    const category = await Category.findOne({ slug: filters.category }).select("_id").lean();
    if (!category) return null; // unknown category → no results
    filter.category = category._id;
  }
  if (filters.city) filter["location.city"] = new RegExp(`^${escapeRegex(filters.city)}$`, "i");
  if (filters.condition) filter.condition = filters.condition;
  if (filters.minPrice != null || filters.maxPrice != null) {
    filter.price = {
      ...(filters.minPrice != null && { $gte: filters.minPrice }),
      ...(filters.maxPrice != null && { $lte: filters.maxPrice }),
    };
  }
  return filter;
}

export async function listAds(filters: AdFilters): Promise<Paginated<AdDTO>> {
  await connectDB();
  const filter = await buildFilter(filters);
  if (!filter) return emptyPage(ADS_PAGE_SIZE);

  return paginate<AdDoc, AdDTO>(Ad, {
    filter,
    sort: SORTS[filters.sort],
    page: filters.page,
    pageSize: ADS_PAGE_SIZE,
    populate: AD_POPULATE,
  });
}

export async function getAdById(id: string, { incrementViews = false } = {}): Promise<AdDTO | null> {
  if (!isObjectId(id)) return null;
  await connectDB();

  const query = incrementViews
    ? Ad.findByIdAndUpdate(id, { $inc: { views: 1 } }, { returnDocument: "after" })
    : Ad.findById(id);
  const ad = await query.populate(AD_POPULATE).lean();

  return ad ? serialize<AdDTO>(ad) : null;
}

export async function listAdsBySeller(sellerId: string): Promise<AdDTO[]> {
  await connectDB();
  const ads = await Ad.find({ seller: sellerId }).sort({ createdAt: -1 }).populate(AD_POPULATE).lean();
  return serialize<AdDTO[]>(ads);
}

async function assertCategoryExists(categoryId: string) {
  if (!(await Category.exists({ _id: categoryId }))) throw new HttpError(422, "Unknown category");
}

async function findOwnedAd(id: string, sellerId: string) {
  if (!isObjectId(id)) throw new HttpError(404, "Ad not found");
  await connectDB();
  const ad = await Ad.findById(id);
  if (!ad) throw new HttpError(404, "Ad not found");
  if (String(ad.seller) !== sellerId) throw new HttpError(403, "You can only change your own ads");
  return ad;
}

export async function createAd(sellerId: string, input: CreateAdInput) {
  await connectDB();
  await assertCategoryExists(input.category);
  const ad = await Ad.create({ ...input, seller: sellerId });
  return { _id: String(ad._id) };
}

export async function updateAd(id: string, sellerId: string, input: UpdateAdInput) {
  const ad = await findOwnedAd(id, sellerId);
  if (input.category) await assertCategoryExists(input.category);
  const justSold = ad.status !== "sold" && input.status === "sold";
  ad.set(input);
  await ad.save();

  // Let everyone who saved this ad know it's gone.
  if (justSold) {
    const savers = await Wishlist.find({ ad: id }).select("user").lean();
    await notify(savers.map((w) => ({ user: String(w.user), actor: sellerId, type: "sold" as const, ad: id })));
  }
  return { _id: String(ad._id) };
}

export async function deleteAd(id: string, sellerId: string) {
  const ad = await findOwnedAd(id, sellerId);
  await ad.deleteOne();
  // Don't leave orphaned comments, saves or notifications behind.
  await Promise.all([
    Comment.deleteMany({ ad: id }),
    Wishlist.deleteMany({ ad: id }),
    Notification.deleteMany({ ad: id }),
  ]);
  return { _id: id };
}
/** Number of active ads in each category, keyed by category id. */
export async function countActiveAdsByCategory(): Promise<Record<string, number>> {
  await connectDB();
  const rows = await Ad.aggregate<{ _id: unknown; count: number }>([
    { $match: { status: "active" } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((r) => [String(r._id), r.count]));
}

/** Adds one view, but never when the seller looks at their own ad. */
export async function incrementAdViews(id: string, viewerId: string | null) {
  if (!isObjectId(id)) return;
  await connectDB();

  const filter = viewerId ? { _id: id, seller: { $ne: viewerId } } : { _id: id };
  await Ad.updateOne(filter, { $inc: { views: 1 } });
}

/** Live counters for the ad page. */
export async function getAdStats(id: string) {
  if (!isObjectId(id)) throw new HttpError(404, "Ad not found");
  await connectDB();
  const ad = await Ad.findById(id).select("views commentsCount").lean();
  if (!ad) throw new HttpError(404, "Ad not found");
  return { views: ad.views ?? 0, commentsCount: ad.commentsCount ?? 0 };
}