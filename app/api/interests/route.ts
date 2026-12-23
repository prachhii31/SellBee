import { apiHandler } from "@/lib/api-handler";
import { listInterestsForSeller } from "@/features/interest/interest.service";

/** GET /api/interests → interested buyers on my ads */
export const GET = apiHandler({ auth: true }, ({ userId }) => listInterestsForSeller(userId));
