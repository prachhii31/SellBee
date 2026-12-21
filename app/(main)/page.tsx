import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "antd";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { AdGridSkeleton } from "@/components/ui/ad-grid-skeleton";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { countActiveAdsByCategory, listAds } from "@/features/ads/ads.service";
import { PopularCategories } from "@/features/categories/components/popular-categories";
import { listCategories } from "@/features/categories/categories.service";
import { Hero } from "@/features/home/components/hero";

const viewAll = (
  <Link href="/search" className="border-b border-ink/40 pb-0.5 text-sm text-ink transition-colors hover:border-ink">
    View All →
  </Link>
);

export default function HomePage() {
  return (
    <>
      <Hero />

      <PageContainer className="py-10!">
        <PageHeader as="h2" title="Popular Categories" extra={viewAll} />
        <Suspense fallback={<Skeleton active paragraph={{ rows: 3 }} />}>
          <PopularSection />
        </Suspense>

        <div className="mt-12 border-t border-line pt-10" />
        <PageHeader as="h2" title="Trending Listings" extra={viewAll} />
        <Suspense fallback={<AdGridSkeleton />}>
          <LatestAds />
        </Suspense>
      </PageContainer>
    </>
  );
}

async function PopularSection() {
  await connection();
  const [categories, counts] = await Promise.all([listCategories(), countActiveAdsByCategory()]);
  return <PopularCategories categories={categories} counts={counts} />;
}

async function LatestAds() {
  await connection();
  const { items } = await listAds({ sort: "newest", page: 1 });
  return <AdGrid ads={items} empty="No ads yet. Be the first to post one!" />;
}
