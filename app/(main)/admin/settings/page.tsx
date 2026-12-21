import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/admin/admin.service";
import { getSettings } from "@/features/settings/settings.service";
import { SettingsForm } from "@/features/settings/components/settings-form";

export const metadata: Metadata = { title: "Site settings" };

export default async function AdminSettingsPage() {
  await requireAdmin().catch(() => notFound());
  const settings = await getSettings();
  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Site settings</h2>
      <SettingsForm initial={settings} />
    </>
  );
}
