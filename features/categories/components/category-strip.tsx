"use client";

import Link from "next/link";
import { CategoryThumb } from "@/components/ui/category-thumb";
import type { CategoryDTO } from "../categories.types";

export function CategoryStrip({ categories }: { categories: CategoryDTO[] }) {
  return (
    <div className="grid grid-cols-3 justify-items-center gap-x-6 gap-y-8 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
      {categories.map((c) => (
        <Link key={c._id} href={`/search?category=${c.slug}`} className="group flex flex-col items-center text-center">
          <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-xl bg-tile transition-colors group-hover:bg-brand-light sm:h-32 sm:w-32">
            <CategoryThumb slug={c.slug} icon={c.icon} className="h-full w-full transition-transform group-hover:scale-110" />
          </div>
          <p className="mt-2 text-sm font-medium leading-tight text-ink">{c.name}</p>
        </Link>
      ))}
    </div>
  );
}