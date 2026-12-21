import { apiHandler } from "@/lib/api-handler";
import { requireAdmin } from "@/features/admin/admin.service";
import { updateSettingsSchema } from "@/features/settings/settings.schema";
import { getSettings, updateSettings } from "@/features/settings/settings.service";

/** GET /api/admin/settings → all settings (admins only) */
export const GET = apiHandler({}, async () => {
  await requireAdmin();
  return getSettings();
});

/** PATCH /api/admin/settings → save settings (admins only) */
export const PATCH = apiHandler({ body: updateSettingsSchema }, async ({ body }) =>
  updateSettings(await requireAdmin(), body),
);
