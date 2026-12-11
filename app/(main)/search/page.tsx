import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Card, Skeleton } from "antd";
import { PageContainer } from "@/components/ui/page-container";
import { AdGridSkeleton } from "@/components/ui/ad-grid-skeleton";
import { AdFilters } from "@/features/ads/components/ad-filters";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { AdPagination } from "@/features/ads/components/ad-pagination";
import { adFiltersSchema } from "@/features/ads/ads.schema";
import { listAds } from "@/features/ads/ads.service";
import { listCategories } from "@/features/categories/categories.service";

export const metadata: Metadata = { title: "Browse ads" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <PageContainer>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside>
          <Suspense fallback={<Card><Skeleton active paragraph={{ rows: 8 }} /></Card>}>
            <Filters />
          </Suspense>
        </aside>
        <section>
          <Suspense fallback={<AdGridSkeleton count={6} />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
    </PageContainer>
  );
}

async function Filters() {
  await connection();
  return <AdFilters categories={await listCategories()} />;
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const raw = await searchParams;
  // Repeated params (?a=1&a=2) arrive as arrays; keep the first value.
  const flat = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const parsed = adFiltersSchema.safeParse(flat);
  const filters = parsed.success ? parsed.data : adFiltersSchema.parse({});
  const result = await listAds(filters);

  return (
    <>
      <h1 className="mb-4 text-lg font-semibold">
        {filters.q ? `Results for “${filters.q}”` : "All ads"}{" "}
        <span className="font-normal text-gray-500">({result.total})</span>
      </h1>
      <AdGrid ads={result.items} empty="No ads match your filters" />
      <AdPagination page={result.page} total={result.total} pageSize={result.pageSize} />
    </>
  );
}
