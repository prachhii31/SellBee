import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageContainer } from "@/components/ui/page-container";
import { AdGridSkeleton } from "@/components/ui/ad-grid-skeleton";
import { AdFilters, SearchControls } from "@/features/ads/components/ad-filters";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { AdPagination } from "@/features/ads/components/ad-pagination";
import { adFiltersSchema } from "@/features/ads/ads.schema";
import { listAds, searchStats } from "@/features/ads/ads.service";
import { listCategories } from "@/features/categories/categories.service";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Browse ads" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <PageContainer>
      <Suspense fallback={<AdGridSkeleton count={6} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const parsed = adFiltersSchema.safeParse(await searchParams);
  if (!parsed.success) return <p>Invalid filters. <Link className="underline" href="/search">Clear filters</Link></p>;
  const filters = parsed.data;
  const [categories, result, stats] = await Promise.all([
    listCategories(), listAds(filters), searchStats(filters),
  ]);
  const parent = categories.find(c => c.slug === filters.category || c.children.some(s => s.slug === filters.category));
  const child = parent?.children.find(s => s.slug === filters.category);
  const location = [filters.city, filters.state].filter(Boolean).join(", ");
  const prices = stats.ranges.summary;
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-2 text-sm text-muted">
        <Link href="/">Home</Link> / <Link href="/search">All ads</Link>
        {parent && <> / <Link href={"/search?category=" + parent.slug}>{parent.name}</Link></>}
        {child && <> / <span className="text-ink">{child.name}</span></>}
      </nav>
      <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside><AdFilters categories={categories} stats={stats} /></aside>
        <section className="min-w-0">
          <h1 className="mb-3 text-2xl font-semibold">
            {child?.name ?? parent?.name ?? "All ads"}
            {filters.q && " matching “" + filters.q + "”"}
            {location && " in " + location}
            <span className="ml-2 text-base font-normal text-muted">({result.total})</span>
          </h1>
          {prices && parent && (
            <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <span>{parent.slug === "jobs" ? "Monthly salary" : "Asking price"} · {formatPrice(prices.low)}
                {prices.high !== prices.low && " – " + formatPrice(prices.high)}</span>
              <span>Average · {formatPrice(Math.round(prices.average))}</span>
            </div>
          )}
          <SearchControls />
          <AdGrid compact ads={result.items} empty="No ads match your filters" />
          <AdPagination page={result.page} total={result.total} pageSize={result.pageSize} />
        </section>
      </div>
    </>
  );
}
