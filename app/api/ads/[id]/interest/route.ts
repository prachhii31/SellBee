import { apiHandler } from "@/lib/api-handler";
import { shareInterestSchema } from "@/features/interest/interest.schema";
import { getMyInterest, shareInterest } from "@/features/interest/interest.service";

/** GET /api/ads/:id/interest → my current share on this ad (or null) */
export const GET = apiHandler({ auth: true }, ({ params, userId }) => getMyInterest(params.id, userId));

/** POST /api/ads/:id/interest → share (or replace) my meetup pin with the seller */
export const POST = apiHandler({ auth: true, body: shareInterestSchema, status: 201 }, ({ params, userId, body }) =>
  shareInterest(params.id, userId, body),
);
