import { apiHandler } from "@/lib/api-handler";
import { deleteInterest } from "@/features/interest/interest.service";

/** DELETE /api/interests/:id → buyer withdraws, or seller dismisses */
export const DELETE = apiHandler({ auth: true }, ({ params, userId }) => deleteInterest(params.id, userId));
