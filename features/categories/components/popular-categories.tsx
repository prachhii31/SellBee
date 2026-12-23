import Link from "next/link";
import { CategoryThumb } from "@/components/ui/category-thumb";
import type { CategoryDTO } from "../categories.types";

/** Home page category grid: a light square tile with the picture, the name centred underneath. */
export function PopularCategories({ categories }: { categories: CategoryDTO[] }) {
  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 lg:gap-x-14">
      {categories.map((c) => (
        <Link
          key={c._id}
          href={{ pathname: "/search", query: { category: c.slug } }}
          className="group flex flex-col items-center gap-3 text-center"
        >
          <div className="flex aspect-square w-full max-w-36 items-center justify-center rounded-2xl bg-[#f7f8fa] transition group-hover:shadow-md">
            <CategoryThumb
              slug={c.slug}
              icon={c.icon}
              className="h-3/4 w-3/4 transition-transform group-hover:scale-105"
              iconClassName="text-4xl text-brand-dark!"
            />
          </div>
          <span className="text-base leading-tight font-medium text-ink group-hover:text-brand-dark">{c.name}</span>
        </Link>
      ))}
    </div>
  );
}
