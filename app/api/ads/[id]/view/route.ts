import { cookies } from "next/headers";
import { apiHandler } from "@/lib/api-handler";
import { getAdStats, incrementAdViews } from "@/features/ads/ads.service";

const ONE_DAY = 60 * 60 * 24;

/** Current views + comments count (polled by the ad page). */
export const GET = apiHandler({}, ({ params }) => getAdStats(params.id));

/** Counts a view once per browser per day, then returns the latest counts. */
export const POST = apiHandler({}, async ({ params, userId }) => {
  const jar = await cookies();
  const key = `viewed_${params.id}`;

  if (!jar.has(key)) {
    await incrementAdViews(params.id, userId);
  }
  // Preserve the daily counting window while updating the viewing order.
  const previous = jar.get(key)?.value.split(".")[0];
  const now = Date.now();
  const first = previous && /^\d{13}$/.test(previous) ? Number(previous) : now;
  jar.set(key, first + "." + now, { expires: new Date(first + ONE_DAY * 1000), httpOnly: true, sameSite: "lax", path: "/" });
  return getAdStats(params.id);
});
