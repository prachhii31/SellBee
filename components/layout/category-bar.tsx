"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import dayjs from "dayjs";
import { DownOutlined, MenuOutlined, UpOutlined } from "@ant-design/icons";
import { useFetch } from "@/hooks/use-fetch";
import type { CategoryDTO } from "@/features/categories/categories.types";
import { QUICK_CATEGORY_SLUGS } from "@/config/constants";
import { CategoryThumb } from "@/components/ui/category-thumb";

/**
 * Mega-menu order: these slugs come first, in this order; every other category follows in
 * its normal order. The menu reads top-to-bottom, column by column, so to move a category
 * into an earlier column, move it up here.
 */
const MENU_FIRST = ["cars", "properties", "mobiles", "fashion"];

/** Rough height of a category block: heading ≈ 2 rows, plus one row per subcategory. */
const blockHeight = (c: CategoryDTO) => 2 + c.children.length;

/**
 * Split categories into `count` columns, top-to-bottom in menu order, choosing the split
 * points so the tallest column is as short as possible (no big empty gaps).
 */
function toColumns(categories: CategoryDTO[], count: number) {
  const rank = (c: CategoryDTO) => {
    const i = MENU_FIRST.indexOf(c.slug);
    return i === -1 ? MENU_FIRST.length : i;
  };
  const items = [...categories].sort((a, b) => rank(a) - rank(b)); // stable: others keep their order
  const n = items.length;
  const k = Math.max(1, Math.min(count, n));

  // prefix[i] = total height of the first i items
  const prefix = [0];
  for (const c of items) prefix.push(prefix[prefix.length - 1] + blockHeight(c));

  // best[j][i] = smallest possible tallest-column height when the first i items fill j columns
  const best = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const cut = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(0));
  best[0][0] = 0;
  for (let j = 1; j <= k; j++) {
    for (let i = 1; i <= n; i++) {
      for (let p = j - 1; p < i; p++) {
        const tallest = Math.max(best[j - 1][p], prefix[i] - prefix[p]);
        if (tallest < best[j][i]) {
          best[j][i] = tallest;
          cut[j][i] = p;
        }
      }
    }
  }

  // Walk the cut points back to build the columns
  const columns: CategoryDTO[][] = [];
  for (let j = k, i = n; j > 0; j--) {
    const p = cut[j][i];
    columns.unshift(items.slice(p, i));
    i = p;
  }
  return columns;
}

/** Second header row: "All categories" mega menu, quick category chips and today's date. */
export function CategoryBar({ inline = false }: { inline?: boolean } = {}) {
  const [requested, setRequested] = useState(!inline);
  const { data: categories = [], loading, error } = useFetch<CategoryDTO[]>(requested ? "/api/categories" : null);
  const pathname = usePathname();
  // The page the menu was opened on. Going to another page (including Back) closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  const close = () => setOpenedOn(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // slug → name, for main categories and subcategories
  const bySlug = new Map<string, string>(
    categories.flatMap((c) => [
      [c.slug, c.name] as const,
      ...c.children.map((s) => [s.slug, s.name] as const),
    ]),
  );
  // keep only the chips that exist in the database
  const quick = QUICK_CATEGORY_SLUGS.filter((slug) => bySlug.has(slug));

  // While open: close on a click outside the trigger and visible panel, or on Esc.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !panelRef.current?.contains(target)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={inline ? "" : "relative bg-page shadow-[0_1px_0_var(--color-line)]"}>
      <div className={inline ? "" : "mx-auto flex max-w-7xl items-center gap-3 px-4 py-2"}>
        <button
          type="button"
          ref={triggerRef}
          aria-expanded={open}
          aria-controls="all-categories"
          onClick={() => {
            setRequested(true);
            setOpenedOn(open ? null : pathname);
          }}
          className={inline ? "flex cursor-pointer items-center gap-2" : "flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-base font-bold text-white uppercase transition-colors hover:bg-brand-hover"}
        >
          {inline ? "Categories" : <><MenuOutlined /> All categories</>}
          {open ? <UpOutlined className="text-xs" /> : <DownOutlined className="text-xs" />}
        </button>

        {!inline && <><nav className="flex flex-1 gap-3 overflow-x-auto px-2 [scrollbar-width:none]">
          {quick.map((slug) => (
            <Link
              key={slug}
              href={`/search?category=${slug}`}
              className="shrink-0 rounded-full border border-line px-4 py-2 text-base text-ink! transition-colors hover:border-brand hover:text-brand-dark!"
            >
              {bySlug.get(slug)}
            </Link>
          ))}
        </nav>

        <span suppressHydrationWarning className="hidden shrink-0 border-l border-line pl-4 text-sm text-muted xl:block">
          {dayjs().format("D MMM, YYYY")}
        </span></>}
      </div>

      {/* Mega menu: full width under the bar, every category with its subcategories */}
      {open && (
        <div id="all-categories" className="absolute inset-x-0 top-full z-40">
          <div className="mx-auto max-w-7xl px-4">
            <div ref={panelRef} className="max-h-[calc(100vh-9rem)] overflow-y-auto rounded-b-[28px] border border-t-0 border-line bg-surface px-6 py-8 shadow-[0_24px_48px_-24px_rgba(0,0,0,.25)] sm:px-10">
              {loading && <p role="status">Loading categories...</p>}
              {error && <Link href="/search">Browse all listings</Link>}
              <div className="grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-4">
                {toColumns(categories, 4).map((column, i) => (
                  <div key={i}>
                {column.map((c) => (
                  <section key={c._id} className="mb-6 border-b border-line pb-5">
                    {/* Main category: picture + bold name */}
                    <Link
                      href={`/search?category=${c.slug}`}
                      onClick={close}
                      className="flex items-center gap-3 text-lg font-bold text-ink! hover:underline"
                    >
                      <CategoryThumb
                        slug={c.slug}
                        icon={c.icon}
                        className="size-12 shrink-0"
                        iconClassName="text-2xl text-brand-dark!"
                      />
                      {c.name}
                    </Link>

                    {/* Its subcategories */}
                    {c.children.length > 0 && (
                      <ul className="mt-4 flex flex-col gap-2.5">
                        {c.children.map((s) => (
                          <li key={s._id}>
                            <Link
                              href={`/search?category=${s.slug}`}
                              onClick={close}
                              className="text-base text-ink! hover:text-brand-dark! hover:underline"
                            >
                              {s.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
