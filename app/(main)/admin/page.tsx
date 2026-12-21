import { StatGrid } from "@/components/ui/stat-grid";
import { getAdminStats } from "@/features/admin/admin.service";

export default async function AdminOverview() {
  const s = await getAdminStats();
  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Overview</h2>
      <StatGrid items={[
        { title: "Total users", value: s.users },
        { title: "Sellers", value: s.sellers },
        { title: "Buyers", value: s.buyers },
        { title: "Blocked users", value: s.blocked },
        { title: "Total ads", value: s.ads },
        { title: "Active ads", value: s.activeAds },
        { title: "Sold ads", value: s.soldAds },
      ]} />
    </>
  );
}