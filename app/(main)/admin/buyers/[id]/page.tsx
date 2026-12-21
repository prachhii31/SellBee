import { notFound } from "next/navigation";
import { StatGrid } from "@/components/ui/stat-grid";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { getBuyerStats, listWishlistAds } from "@/features/wishlist/wishlist.service";
import { getAdminUser, requireAdmin } from "@/features/admin/admin.service";
import { UserSummary } from "@/features/admin/components/user-summary";

export default async function AdminBuyerDetail({ params }: PageProps<"/admin/buyers/[id]">) {
  const { id } = await params;
  await requireAdmin().catch(() => notFound());
  const user = await getAdminUser(id);
  if (!user) notFound();
  const [s, saved] = await Promise.all([getBuyerStats(id), listWishlistAds(id)]);

  return (
    <>
      <UserSummary user={user} backHref="/admin/buyers" backLabel="All buyers" />
      <StatGrid
        items={[
          { title: "Saved ads", value: s.saved },
          { title: "Still available", value: s.live },
          { title: "Already sold", value: s.sold },
        ]}
      />
      <h3 className="mt-8 mb-3 text-lg font-semibold">Saved ads ({saved.length})</h3>
      <AdGrid ads={saved} compact empty={<p className="text-gray-500">This buyer hasn&apos;t saved any ads.</p>} />
    </>
  );
}
