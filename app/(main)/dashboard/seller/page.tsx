import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Tag } from "antd";
import { StatGrid } from "@/components/ui/stat-grid";
import { getSessionUserId } from "@/lib/session";
import { getSellerStats } from "@/features/ads/ads.service";

export const metadata: Metadata = { title: "Seller dashboard" };

export default async function SellerOverview() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login?next=/dashboard/seller");
  const s = await getSellerStats(userId);

  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Overview</h2>
      <StatGrid items={[
        { title: "Total ads", value: s.total },
        { title: "Live ads", value: s.active },
        { title: "Sold", value: s.sold },
        { title: "Expired", value: s.expired },
        { title: "Total views", value: s.views },
        { title: "Saved by buyers", value: s.saves },
      ]} />

      <h3 className="mt-8 mb-3 text-lg font-semibold">Top ads by views</h3>
      {s.topAds.length === 0 ? (
        <p className="text-gray-500">No ads yet. <Link href="/post">Post your first ad</Link></p>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line">
          {s.topAds.map((a) => (
            <li key={a._id} className="flex items-center justify-between p-3">
              <Link href={`/ads/${a._id}`}>{a.title}</Link>
              <span className="flex items-center gap-3 text-gray-500">
                {a.views} views
                <Tag color={a.status === "active" ? "green" : "default"}>{a.status}</Tag>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}