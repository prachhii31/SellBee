import { Recommendations } from "@/features/home/components/recommendations";
import { cookies } from "next/headers";
import { AdCard } from "@/features/ads/components/ad-card";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "antd";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { AdGridSkeleton } from "@/components/ui/ad-grid-skeleton";
import { listAds, listRecentlyViewed } from "@/features/ads/ads.service";
import { PopularCategories } from "@/features/categories/components/popular-categories";
import { listCategories } from "@/features/categories/categories.service";
import { Hero } from "@/features/home/components/hero";

const viewAll = (
  <Link href="/search" className="text-sm font-semibold text-brand-dark hover:underline">
    View All →
  </Link>
);

export default function HomePage() {
  return (
    <div className="marketplace-home">
      <Hero />

      <PageContainer className="py-12! [&_h2]:font-sans [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:tracking-tight">
        <Suspense fallback={<Skeleton active paragraph={{ rows: 3 }} />}>
          <PopularSection />
        </Suspense>

        <Suspense fallback={null}><RecentlyViewed /></Suspense>
        <div className="mt-9" />
        <PageHeader as="h2" title="Fresh recommendations" extra={viewAll} />
        <Suspense fallback={<AdGridSkeleton />}>
          <LatestAds />
        </Suspense>
        <section className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-linear-to-r from-blue-950 to-blue-800 p-8 text-white md:p-12">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[.16em] text-blue-200 uppercase">Sell on SellBee</p>
            <h2>Give your things a second life.</h2>
            <p className="mt-2 text-blue-50">Add photos, set your price and reach buyers nearby.</p>
          </div>
          <Link href="/post" className="rounded-full bg-white px-6 py-3 font-semibold text-brand-dark hover:bg-brand-light">Post an ad &rarr;</Link>
        </section>
      </PageContainer>
    </div>
  );
}

async function PopularSection() {
  await connection();
  return <PopularCategories categories={await listCategories()} />;
}

async function LatestAds() {
  await connection();
  const initial = await listAds({ sort: "newest", page: 1 });
  return <Recommendations initial={initial} />;
}

async function RecentlyViewed() {
  const jar = await cookies();
  const ids = jar.getAll().filter(c => c.name.startsWith("viewed_"))
    .sort((a, b) => Number(b.value.split(".")[1] || 0) - Number(a.value.split(".")[1] || 0))
    .map(c => c.name.slice(7));
  const ads = await listRecentlyViewed(ids);
  if (!ads.length) return null;
  return (
    <section className="mt-10 rounded-2xl bg-linear-to-b from-brand-light to-blue-50/40 p-4 sm:p-6">
      <h2 className="mb-5 text-xl!">Recently viewed items</h2>
      <div className="flex snap-x gap-4 overflow-x-auto pb-3">
        {ads.map(ad => (
          <div key={ad._id} className="w-[min(88%,410px)] shrink-0 snap-start">
            <AdCard ad={ad} recent />
          </div>
        ))}
      </div>
    </section>
  );
}
