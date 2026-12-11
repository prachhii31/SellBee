import { apiHandler } from "@/lib/api-handler";
import { listWishlistAdIds, listWishlistAds } from "@/features/wishlist/wishlist.service";

/** GET /api/wishlist → saved ads; GET /api/wishlist?ids=1 → just the saved ad ids. */
export const GET = apiHandler({ auth: true }, ({ req, userId }) =>
  req.nextUrl.searchParams.has("ids") ? listWishlistAdIds(userId) : listWishlistAds(userId),
);
