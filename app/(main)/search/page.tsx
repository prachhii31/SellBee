import { SavedSearches } from "@/features/wishlist/components/saved-searches";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageContainer } from "@/components/ui/page-container";
import { AdGridSkeleton } from "@/components/ui/ad-grid-skeleton";
import { AdFilters, SearchControls } from "@/features/ads/components/ad-filters";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { AdPagination } from "@/features/ads/components/ad-pagination";
import { adFiltersSchema } from "@/features/ads/ads.schema";
import { listAds, listFeaturedAds, searchStats } from "@/features/ads/ads.service";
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
  const [categories, result, stats, featured] = await Promise.all([
    listCategories(), listAds(filters), searchStats(filters),
    // Featured strip only on the first page, matching the same filters.
    filters.page === 1 ? listFeaturedAds(filters, 3) : Promise.resolve([]),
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
          <h1 className="market-title mb-3">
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
          <SavedSearches filters={filters} />
          <SearchControls />
          {featured.length > 0 && (
            <div className="mb-6 rounded-[30px] border border-blue-200 bg-blue-100/60 p-3 max-[250px]:p-1 sm:p-5">
              <p className="mb-3 text-sm font-bold tracking-[0.16em] text-brand-dark uppercase">Featured</p>
              <AdGrid compact ads={featured} />
            </div>
          )}
          <AdGrid compact ads={result.items} empty="No ads match your filters" />
          <AdPagination page={result.page} total={result.total} pageSize={result.pageSize} />
        </section>
      </div>
    </>
  );
}
