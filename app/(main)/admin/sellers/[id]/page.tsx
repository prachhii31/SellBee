import { notFound } from "next/navigation";
import { StatGrid } from "@/components/ui/stat-grid";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { getSellerStats, listAdsBySeller } from "@/features/ads/ads.service";
import { getAdminUser, requireAdmin } from "@/features/admin/admin.service";
import { UserSummary } from "@/features/admin/components/user-summary";

export default async function AdminSellerDetail({ params }: PageProps<"/admin/sellers/[id]">) {
  const { id } = await params;
  await requireAdmin().catch(() => notFound());
  const user = await getAdminUser(id);
  if (!user) notFound();
  const [s, ads] = await Promise.all([getSellerStats(id), listAdsBySeller(id)]);

  return (
    <>
      <UserSummary user={user} backHref="/admin/sellers" backLabel="All sellers" />
      <StatGrid
        items={[
          { title: "Total ads", value: s.total },
          { title: "Live ads", value: s.active },
          { title: "Sold", value: s.sold },
          { title: "Expired", value: s.expired },
          { title: "Total views", value: s.views },
          { title: "Saved by buyers", value: s.saves },
        ]}
      />
      <h3 className="mt-8 mb-3 text-lg font-semibold">Ads ({ads.length})</h3>
      <AdGrid ads={ads} compact empty={<p className="text-gray-500">This seller has no ads.</p>} />
    </>
  );
}
