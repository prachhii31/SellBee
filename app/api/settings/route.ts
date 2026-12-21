import { apiHandler } from "@/lib/api-handler";
import { getPublicSettings } from "@/features/settings/settings.service";

/** GET /api/settings → the settings anyone may see (photo limit, contact info…) */
export const GET = apiHandler({}, () => getPublicSettings());
