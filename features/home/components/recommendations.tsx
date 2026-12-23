"use client";

import { useState } from "react";
import { Button } from "antd";
import Link from "next/link";
import { ArrowRightOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { AdGrid } from "@/features/ads/components/ad-grid";
import type { AdDTO, Paginated } from "@/features/ads/ads.types";

type Page = Paginated<AdDTO>;

export function Recommendations({ initial }: { initial: Page }) {
  const [results, setResults] = useState(initial);
  const [sort, setSort] = useState("popular");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function load(nextSort: string, page = 1) {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const params = new URLSearchParams({ sort: nextSort, page: String(page) });
      const data = await api.get<Page>("/api/ads?" + params);
      const items = page === 1 ? data.items : [...results.items, ...data.items];
      setResults({ ...data, items: Array.from(new Map(items.map(ad => [ad._id, ad])).values()) });
      setSort(nextSort);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const tabs = [["popular", "Trending"], ["newest", "New Arrivals"], ["price_asc", "Lowest Price"]];
  return (
    <section aria-label="Marketplace listings" aria-busy={busy}>
      <p className="flex items-center gap-3 font-bold tracking-[.18em] text-brand-dark uppercase"><span className="h-px w-9 bg-brand-dark" /> Featured listings</p>
      <h2 className="mt-5 text-[clamp(2.25rem,3.2vw,3.65rem)] leading-[1.04] font-bold tracking-[-.045em] text-blue-950">
        What buyers<br />are <span className="font-normal text-brand-dark">looking for.</span>
      </h2>
      <div className="mt-6 mb-10 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-3xl text-[clamp(1rem,1.2vw,1.35rem)] leading-relaxed text-slate-600">
          Browse listings across India, save your favourites and chat directly with sellers.
        </p>
        <Link href={"/search?sort=" + sort} className="flex items-center gap-3 text-lg font-semibold text-brand-dark">
          View all listings <span className="grid size-11 place-items-center rounded-full border border-blue-200 hover:bg-blue-100"><ArrowRightOutlined /></span>
        </Link>
      </div>
      <div className="mb-7 flex flex-wrap gap-1.5">
        {tabs.map(([key, label]) => (
          <button key={key} disabled={busy} aria-pressed={sort === key} onClick={() => load(key)}
            className="cursor-pointer rounded-full border border-line bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand aria-pressed:border-brand-dark aria-pressed:bg-brand-dark aria-pressed:text-white aria-pressed:shadow-md sm:px-5 sm:text-[17px]">
            {label}
          </button>
        ))}
        <span className="sr-only" role="status">{busy ? "Loading listings..." : results.total + (results.total === 1 ? " listing" : " listings")}</span>
      </div>
      {error && <p role="alert" className="mb-3 text-danger">Could not update listings. Please try again.</p>}
      <AdGrid ads={results.items} empty="No ads yet. Be the first to post one!" />
      {results.page < results.totalPages && (
        <div className="mt-6 text-center">
          <Button shape="round" size="large" loading={busy} onClick={() => load(sort, results.page + 1)}>Load more</Button>
        </div>
      )}
    </section>
  );
}
