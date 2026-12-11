import { apiHandler } from "@/lib/api-handler";
import { HttpError } from "@/lib/response";
import { updateAdSchema } from "@/features/ads/ads.schema";
import { deleteAd, getAdById, updateAd } from "@/features/ads/ads.service";

export const GET = apiHandler({}, async ({ params }) => {
  const ad = await getAdById(params.id);
  if (!ad) throw new HttpError(404, "Ad not found");
  return ad;
});

export const PATCH = apiHandler({ auth: true, body: updateAdSchema }, ({ params, userId, body }) =>
  updateAd(params.id, userId, body),
);

export const DELETE = apiHandler({ auth: true }, ({ params, userId }) => deleteAd(params.id, userId));
