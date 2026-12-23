"use client";

import { useState } from "react";
import { Button } from "antd";
import { DEFAULT_CATEGORIES } from "@/config/constants";
import { api } from "@/lib/api";
import { AdGrid } from "@/features/ads/components/ad-grid";
import type { AdDTO, Paginated } from "@/features/ads/ads.types";

type Page = Paginated<AdDTO>;

export function Recommendations({ initial }: { initial: Page }) {
  const [results, setResults] = useState(initial);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function load(nextCategory: string, nextSort: string, page = 1) {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      const params = new URLSearchParams({ sort: nextSort, page: String(page) });
      if (nextCategory) params.set("category", nextCategory);
      const data = await api.get<Page>("/api/ads?" + params);
      const items = page === 1 ? data.items : [...results.items, ...data.items];
      setResults({ ...data, items: Array.from(new Map(items.map(ad => [ad._id, ad])).values()) });
      setCategory(nextCategory);
      setSort(nextSort);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const chip = "shrink-0 cursor-pointer rounded-full border border-line bg-white px-4 py-2 text-sm transition-colors hover:border-brand aria-pressed:border-brand-dark aria-pressed:bg-brand-dark aria-pressed:text-white";
  return (
    <section aria-label="Recommendation filters" aria-busy={busy}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 basis-80 gap-2 overflow-x-auto py-1">
          {[{ slug: "", name: "All" }, ...DEFAULT_CATEGORIES].map(c => (
            <button key={c.slug} className={chip} disabled={busy} aria-pressed={category === c.slug}
              onClick={() => load(c.slug, sort)}>{c.name}</button>
          ))}
        </div>
        <select aria-label="Sort recommendations" className="cursor-pointer rounded-full border border-line bg-white px-4 py-2 text-sm"
          value={sort} disabled={busy} onChange={e => load(category, e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>
      <div className="mb-4 flex items-center gap-4 text-sm text-muted">
        <span role="status">{busy ? "Loading listings..." : results.items.length + " of " + results.total + " listings"}</span>
        {(category || sort !== "newest") &&
          <button disabled={busy} onClick={() => load("", "newest")} className="cursor-pointer text-brand-dark underline">Reset filters</button>}
      </div>
      {error && <p role="alert" className="mb-3 text-danger">Could not update listings. Please try again.</p>}
      <AdGrid ads={results.items} empty={category ? "No listings in this category yet." : "No ads yet. Be the first to post one!"} />
      {results.page < results.totalPages && (
        <div className="mt-6 text-center">
          <Button shape="round" size="large" loading={busy} onClick={() => load(category, sort, results.page + 1)}>Load more</Button>
        </div>
      )}
    </section>
  );
}
