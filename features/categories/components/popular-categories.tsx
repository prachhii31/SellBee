import Link from "next/link";
import Image from "next/image";
import type { CategoryDTO } from "../categories.types";

const TINTS = ["bg-blue-50", "bg-orange-50", "bg-rose-50", "bg-sky-50", "bg-amber-50", "bg-red-50"];

export function PopularCategories({
  categories,
  counts,
}: {
  categories: CategoryDTO[];
  counts: Record<string, number>;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {categories.slice(0, 6).map((c, i) => (
        <Link
          key={c._id}
          href={`/search?category=${c.slug}`}
          className="group overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-1 hover:shadow-lg"
        >
          <div className={`flex h-32 items-center justify-center ${TINTS[i % TINTS.length]}`}>
            <Image
              src={`/categories/${c.slug}.png`}
              alt=""
              width={96}
              height={96}
              className="h-24 w-24 object-contain transition-transform group-hover:scale-110"
            />
          </div>
          <div className="p-3 text-center">
            <p className="font-semibold text-ink">{c.name}</p>
            <p className="text-xs text-muted">{(counts[c._id] ?? 0).toLocaleString("en-IN")} items</p>
          </div>
        </Link>
      ))}
    </div>
  );
}