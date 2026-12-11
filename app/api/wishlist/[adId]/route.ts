import { apiHandler } from "@/lib/api-handler";
import { toggleWishlist } from "@/features/wishlist/wishlist.service";

export const POST = apiHandler({ auth: true }, ({ params, userId }) => toggleWishlist(userId, params.adId));
