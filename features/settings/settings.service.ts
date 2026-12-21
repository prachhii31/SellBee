import "server-only";
import { cache } from "react";
import { connectDB } from "@/lib/db";
import { logAdminAction } from "@/features/admin/audit.service";
import { Setting } from "./setting.model";
import { DEFAULT_SETTINGS, type PublicSettings, type SiteSettings } from "./settings.types";
import type { UpdateSettingsInput } from "./settings.schema";

const KEY = "site";

/** Current settings: saved values on top of defaults. Read once per request. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    await connectDB();
    const doc = (await Setting.findOne({ key: KEY }).lean()) as Record<string, unknown> | null;
    const out: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const k of Object.keys(DEFAULT_SETTINGS)) {
      if (doc?.[k] !== undefined && doc[k] !== null) out[k] = doc[k];
    }
    return out as SiteSettings;
  } catch (err) {
    // Never take the whole site down because settings couldn't load.
    console.error("Could not load settings, using defaults", err);
    return DEFAULT_SETTINGS;
  }
});

export async function getPublicSettings(): Promise<PublicSettings> {
  const s = await getSettings();
  return {
    siteName: s.siteName,
    contactEmail: s.contactEmail,
    contactPhone: s.contactPhone,
    announcement: s.announcement,
    adExpiryDays: s.adExpiryDays,
    maxAdImages: s.maxAdImages,
    premiumPrice: s.premiumPrice,
  };
}

export async function updateSettings(adminId: string, input: UpdateSettingsInput) {
  await connectDB();
  await Setting.updateOne({ key: KEY }, { $set: input }, { upsert: true });
  await logAdminAction(adminId, "settings.update", { type: "settings", id: KEY, label: "Site settings" }, {
    changed: Object.keys(input).join(", "),
  });
  return { saved: true };
}