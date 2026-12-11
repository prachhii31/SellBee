"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CategoryIcon } from "@/components/ui/category-icon";
import type { CategoryDTO } from "../categories.types";

/** Shows /categories/<slug>.png, falling back to the icon if the image is missing. */
function CategoryImage({ category }: { category: CategoryDTO }) {
  const [failed, setFailed] = useState(false);

  if (failed) return <CategoryIcon name={category.icon} className="text-3xl text-brand!" />;

  return (
    <Image
      src={`/categories/${category.slug}.png`}
      alt=""
      width={80}
      height={80}
      className="h-16 w-16 object-contain transition-transform group-hover:scale-110 sm:h-20 sm:w-20"
      onError={() => setFailed(true)}
    />
  );
}

export function CategoryStrip({ categories }: { categories: CategoryDTO[] }) {
  return (
    <div className="grid grid-cols-3 justify-items-centergap-x-6 gap-y-8 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
      {categories.map((c) => (
        <Link key={c._id} href={`/search?category=${c.slug}`} className="group flex flex-col items-center text-center">
          <div className="flex h-28 w-28 items-center sm:h-32 sm:w-32 justify-center rounded-xl bg-tile transition-colors group-hover:bg-brand-light">
            <CategoryImage category={c} />
          </div>
          <p className="mt-2 text-sm font-medium leading-tight text-ink">{c.name}</p>
        </Link>
      ))}
    </div>
  );
}