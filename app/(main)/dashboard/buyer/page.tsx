import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LinkButton } from "@/components/ui/link-button";
import { StatGrid } from "@/components/ui/stat-grid";
import { getSessionUserId } from "@/lib/session";
import { getBuyerStats } from "@/features/wishlist/wishlist.service";

export const metadata: Metadata = { title: "Buyer dashboard" };

export default async function BuyerOverview() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login?next=/dashboard/buyer");
  const s = await getBuyerStats(userId);

  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Overview</h2>
      <StatGrid items={[
        { title: "Saved ads", value: s.saved },
        { title: "Still available", value: s.live },
        { title: "Already sold", value: s.sold },
      ]} />
      <div className="mt-6 flex gap-3">
        <LinkButton href="/dashboard/buyer/saved" type="primary">View saved ads</LinkButton>
        <LinkButton href="/search">Browse ads</LinkButton>
      </div>
    </>
  );
}