import "server-only";
import { categoryFields, fields, rangeKey, requiredField, unit } from "@/config/category-fields";
import { Types, type PipelineStage, type QueryFilter, type SortOrder } from "mongoose";
import { connectDB } from "@/lib/db";
import { emptyPage, paginate } from "@/lib/paginate";
import { HttpError } from "@/lib/response";
import { serialize } from "@/lib/utils";
import { isObjectId } from "@/lib/validation";
import { ADS_PAGE_SIZE, RENEW_WINDOW_DAYS } from "@/config/constants";
import { Category } from "@/features/categories/category.model";
import { requireSeller } from "@/features/auth/seller-access";
import { Notification } from "@/features/notifications/notification.model";
import { notify } from "@/features/notifications/notifications.service";
import { Wishlist } from "@/features/wishlist/wishlist.model";
import { getSettings } from "@/features/settings/settings.service";
import { Ad, type AdDoc } from "./ad.model";
import { canRenew } from "./ads.utils";
import { createAdSchema, type AdFilters, type CreateAdInput, type UpdateAdInput } from "./ads.schema";
import type { AdDTO, Paginated } from "./ads.types";

/** Same populate config everywhere an ad is shown. */
const AD_POPULATE = [
  {
    path: "category",
    select: "name slug parent",
    populate: { path: "parent", select: "name slug" }, // main category of the subcategory
  },
  { path: "seller", select: "name phone avatar createdAt eliteSeller eliteSellerUntil" },
];

const SORTS: Record<AdFilters["sort"], Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  popular: { views: -1, createdAt: -1, _id: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },

};

/** Ads the public may see: active and not expired. Every public list starts from this. */
const liveAdsFilter = () => ({ adminHidden: { $ne: true }, status: "active" as const, expiresAt: { $gt: new Date() } });

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function buildFilter(filters: AdFilters): Promise<QueryFilter<AdDoc> | null> {
  const filter: QueryFilter<AdDoc> = liveAdsFilter();

  if (filters.q) {
    const rx = new RegExp(escapeRegex(filters.q), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }
  if (filters.category) {
    const category = await Category.findOne({ slug: filters.category }).select("_id parent").lean();
    if (!category) return null; // unknown category → no results

    if (category.parent) {
      // Subcategory clicked → only its own ads
      filter.category = category._id;
    } else {
      // Main category / View All → its own ads + all its subcategories' ads
      const subs = await Category.find({ parent: category._id }).select("_id").lean();
      filter.category = { $in: [category._id, ...subs.map((s) => s._id)] };
    }
  }
  if (filters.state) filter["location.state"] = new RegExp(`^${escapeRegex(filters.state)}$`, "i");
  if (filters.city) filter["location.city"] = new RegExp(`^${escapeRegex(filters.city)}$`, "i");
  if (filters.condition) filter.condition = filters.condition;
  if (filters.minPrice != null || filters.maxPrice != null) {
    filter.price = {
      ...(filters.minPrice != null && { $gte: filters.minPrice }),
      ...(filters.maxPrice != null && { $lte: filters.maxPrice }),
    };
  }
  for (const key of categoryFields(filters.category)) {
    const path = "attributes." + key;
    const value = filters[key];
    if (Array.isArray(value) && value.length) filter[path] = { $in: value };
    const min = filters[rangeKey(key, "min")];
    const max = filters[rangeKey(key, "max")];
    if (typeof min === "number" || typeof max === "number") {
      filter[path] = {
        ...(typeof min === "number" && { $gte: min }),
        ...(typeof max === "number" && { $lte: max }),
      };
    }
  }
  return filter;
}

type Bucket = { value: string; count: number };
type Stats = { low: number; high: number; average: number };
export type SearchStats = {
  counts: Record<string, Bucket[]>;
  ranges: Record<string, Stats>;
};

// Exclude a facet's own selection so buyers can see alternative choices.
export async function searchStats(filters: AdFilters): Promise<SearchStats> {
  await connectDB();
  const filter = await buildFilter(filters);
  const stats: SearchStats = { counts: {}, ranges: {} };
  if (!filter) return stats;
  const base = { ...filter };
  delete base.price;
  delete base["location.city"];
  const keys = categoryFields(filters.category);
  for (const key of keys) delete base["attributes." + key];
  const facets: Record<string, PipelineStage.FacetPipelineStage[]> = {};
  const paths = ["price", "location.city", ...keys.map(key => "attributes." + key)];
  for (const path of paths) {
    const rest = Object.fromEntries(paths.filter(p => p !== path && filter[p] != null).map(p => [p, filter[p]]));
    const name = path.split(".").pop()!;
    const numeric = name === "price" || keys.some(key => key === name && unit(key) !== undefined);
    const ref = "$" + path;
    facets[name] = numeric ? [
      { $match: { ...rest, [path]: { $type: "number" } } },
      { $group: { _id: null, low: { $min: ref }, high: { $max: ref }, average: { $avg: ref } } },
    ] : [
      { $match: { ...rest, [path]: { $type: "string", $ne: "" } } },
      { $group: { _id: ref, count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 150 },
      { $project: { _id: 0, value: "$_id", count: 1 } },
    ];
  }
  facets.summary = [
    { $match: filter },
    { $group: { _id: null, low: { $min: "$price" }, high: { $max: "$price" }, average: { $avg: "$price" } } },
  ];
  const common = { ...base };
  delete common.category;
  const [result, categories] = await Promise.all([
    Ad.aggregate([{ $match: base }, { $facet: facets }]),
    Ad.aggregate([{ $match: common }, { $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  stats.counts.category = categories.map(row => ({ value: String(row._id), count: row.count }));
  for (const name of Object.keys(facets)) {
    const rows = result[0]?.[name] ?? [];
    if (rows[0]?.average != null) {
      const { low, high, average } = rows[0];
      stats.ranges[name] = { low, high, average };
    } else stats.counts[name] = rows;
  }
  return stats;
}

function publicListing(ad: AdDTO) {
  if (!ad.showPhoneNumber && ad.seller) delete ad.seller.phone;
  return ad;
}

export async function listAds(filters: AdFilters): Promise<Paginated<AdDTO>> {
  await connectDB();
  const filter = await buildFilter(filters);
  if (!filter) return emptyPage(ADS_PAGE_SIZE);

  const page = await paginate<AdDoc, AdDTO>(Ad, {
    filter,
    sort: SORTS[filters.sort],
    page: filters.page,
    pageSize: ADS_PAGE_SIZE,
    populate: AD_POPULATE,
  });
  page.items.forEach(publicListing);
  return page;
}

/**
 * Live ads with a paid boost still running, newest boost first.
 * Pass the search filters to show only featured ads matching the current search.
 */
export async function listFeaturedAds(filters?: AdFilters, limit = 4): Promise<AdDTO[]> {
  await connectDB();
  const filter = filters ? await buildFilter(filters) : liveAdsFilter();
  if (!filter) return [];
  const ads = await Ad.find({ ...filter, featuredUntil: { $gt: new Date() } })
    .sort({ featuredUntil: -1 })
    .limit(limit)
    .populate(AD_POPULATE)
    .lean();
  return serialize<AdDTO[]>(ads).map(publicListing);
}

export async function getAdById(id: string, { incrementViews = false } = {}): Promise<AdDTO | null> {
  if (!isObjectId(id)) return null;
  await connectDB();

  const query = incrementViews
    ? Ad.findOneAndUpdate({ _id: id, adminHidden: { $ne: true } }, { $inc: { views: 1 } }, { returnDocument: "after" })
    : Ad.findOne({ _id: id, adminHidden: { $ne: true } });
  const ad = await query.populate(AD_POPULATE).lean();

  return ad ? publicListing(serialize<AdDTO>(ad)) : null;
}

/** A seller's ads, newest first. activeOnly hides sold ads (for the public seller page). */
export async function listAdsBySeller(sellerId: string, { activeOnly = false } = {}): Promise<AdDTO[]> {
  if (!isObjectId(sellerId)) return [];
  await connectDB();
  const filter = activeOnly ? { seller: sellerId, ...liveAdsFilter() } : { seller: sellerId, adminHidden: { $ne: true } };
  const ads = await Ad.find(filter).sort({ createdAt: -1 }).populate(AD_POPULATE).lean();
  return serialize<AdDTO[]>(ads).map(publicListing);
}

async function validateAttributes(categoryId: string, attributes: AdDoc["attributes"]) {
  const category = await Category.findOne({ _id: categoryId, parent: { $ne: null } }).select("slug").lean();
  if (!category) throw new HttpError(422, "Choose a subcategory");
  const keys = categoryFields(category.slug);
  for (const key of keys) {
    const value = attributes?.[key];
    if (requiredField(category.slug, key) && (value == null || value === "")) {
      throw new HttpError(422, fields[key].label + " is required");
    }
  }
  return Object.fromEntries(keys.filter(key => attributes?.[key] != null).map(key => [key, attributes?.[key]]));
}

async function findOwnedAd(id: string, sellerId: string) {
  if (!isObjectId(id)) throw new HttpError(404, "Ad not found");
  await connectDB();
  const ad = await Ad.findOne({ _id: id, adminHidden: { $ne: true } });
  if (!ad) throw new HttpError(404, "Ad not found");
  if (String(ad.seller) !== sellerId) throw new HttpError(403, "You can only change your own ads");
  return ad;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Expiry for an ad posted / renewed / republished now, using the configured duration. */
async function freshExpiry() {
  const { adExpiryDays } = await getSettings();
  return new Date(Date.now() + adExpiryDays * DAY_MS);
}

/** Configured photo limit per listing. */
async function checkImageLimit(images?: string[]) {
  const { maxAdImages } = await getSettings();
  if (images && images.length > maxAdImages) throw new HttpError(400, `You can add up to ${maxAdImages} photos`);
}

/** Only the signed-in seller can load the private fields for editing. */
export async function getListingAddress(id: string, sellerId: string) {
  await connectDB();
  const listing = await Ad.findOne({ _id: id, seller: sellerId }).select("privateAddress").lean();
  return createAdSchema.shape.privateAddress.parse(listing?.privateAddress);
}

export async function createAd(sellerId: string, input: CreateAdInput) {
  await requireSeller(sellerId);
  await checkImageLimit(input.images);
  const attributes = await validateAttributes(input.category, input.attributes);
  const ad = await Ad.create({ ...input, attributes, seller: sellerId, expiresAt: await freshExpiry() });
  return { _id: String(ad._id) };
}

export async function updateAd(id: string, sellerId: string, input: UpdateAdInput) {
  // Sellers can still take an existing listing off the market.
  if (input.status !== "sold" || Object.keys(input).length !== 1) await requireSeller(sellerId);
  const ad = await findOwnedAd(id, sellerId);
  await checkImageLimit(input.images);
  if (input.attributes || input.category) {
    const category = input.category ?? String(ad.category);
    const attributes = input.attributes ?? (category === String(ad.category) ? ad.attributes : undefined);
    input.attributes = await validateAttributes(category, attributes);
  }
  const justSold = ad.status !== "sold" && input.status === "sold";
  const republished = ad.status === "sold" && input.status === "active";
  ad.set(input);
  if (republished) ad.expiresAt = await freshExpiry(); // relisting starts a fresh expiry period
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
  // Don't leave orphaned saves or notifications behind.
  await Promise.all([
    Wishlist.deleteMany({ ad: id }),
    Notification.deleteMany({ ad: id }),
  ]);
  return { _id: id };
}
/** Gives an ad another 30 days. Only its seller, and only near or after expiry. */
export async function renewAd(id: string, sellerId: string) {
  await requireSeller(sellerId);
  const ad = await findOwnedAd(id, sellerId);
  if (ad.status === "sold") throw new HttpError(400, "Sold ads can't be renewed. Republish it instead");
  if (!canRenew(ad.expiresAt)) {
    throw new HttpError(400, `You can renew an ad in its last ${RENEW_WINDOW_DAYS} days or after it expires`);
  }
  ad.expiresAt = await freshExpiry();
  await ad.save();
  return { _id: String(ad._id), expiresAt: ad.expiresAt.toISOString() };
}

/** Number of active ads in each category, keyed by category id. */
export async function countActiveAdsByCategory(): Promise<Record<string, number>> {
  await connectDB();
  const rows = await Ad.aggregate<{ _id: unknown; count: number }>([
    { $match: liveAdsFilter() },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((r) => [String(r._id), r.count]));
}

/** Adds one view, but never when the seller looks at their own ad. */
export async function incrementAdViews(id: string, viewerId: string | null) {
  if (!isObjectId(id)) return;
  await connectDB();

  const filter = viewerId ? { _id: id, seller: { $ne: viewerId } } : { _id: id };
  await Ad.updateOne({ ...filter, adminHidden: { $ne: true } }, { $inc: { views: 1 } });
}

/** Live counters for the ad page. */
export async function getAdStats(id: string) {
  if (!isObjectId(id)) throw new HttpError(404, "Ad not found");
  await connectDB();
  const ad = await Ad.findOne({ _id: id, adminHidden: { $ne: true } }).select("views").lean();
  if (!ad) throw new HttpError(404, "Ad not found");
  return { views: ad.views ?? 0 };
}

/** Numbers for the seller dashboard. */
export async function getSellerStats(sellerId: string) {
  await connectDB();
  const now = new Date();
  const mine = { seller: sellerId, adminHidden: { $ne: true } };
  const [total, active, sold, expired, viewsAgg, adIds, topAds] = await Promise.all([
    Ad.countDocuments(mine),
    Ad.countDocuments({ ...mine, status: "active", expiresAt: { $gt: now } }),
    Ad.countDocuments({ ...mine, status: "sold" }),
    Ad.countDocuments({ ...mine, status: "active", expiresAt: { $lte: now } }),
    Ad.aggregate<{ views: number }>([
      { $match: { seller: new Types.ObjectId(sellerId) } },
      { $group: { _id: null, views: { $sum: "$views" } } },
    ]),
    Ad.find(mine).distinct("_id"),
    Ad.find(mine).sort({ views: -1 }).limit(5).select("title views status").lean(),
  ]);
  const saves = await Wishlist.countDocuments({ ad: { $in: adIds } });
  return {
    total,
    active,
    sold,
    expired,
    saves,
    views: viewsAgg[0]?.views ?? 0,
    topAds: topAds.map((a) => ({ _id: String(a._id), title: a.title, views: a.views ?? 0, status: a.status })),
  };
}

export async function listRecentlyViewed(ids: string[]): Promise<AdDTO[]> {
  const valid = ids.filter(id => isObjectId(id)).slice(0, 10);
  if (!valid.length) return [];
  await connectDB();
  const ads = await Ad.find({ ...liveAdsFilter(), _id: { $in: valid } }).populate(AD_POPULATE).lean();
  return serialize<AdDTO[]>(ads).map(publicListing).sort((a, b) => valid.indexOf(a._id) - valid.indexOf(b._id));
}
