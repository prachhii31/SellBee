import "server-only";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import { Category } from "./category.model";
import type { CategoryDTO } from "./categories.types";

/** Main categories, each with its sub-categories in `children`. One query, grouped in code. */
export async function listCategories(): Promise<CategoryDTO[]> {
  await connectDB();
  const all = await Category.find().sort({ order: 1, name: 1 }).select("name slug icon parent").lean();

  const mains = all.filter((c) => !c.parent);
  return serialize<CategoryDTO[]>(
    mains.map((main) => ({
      _id: main._id,
      name: main.name,
      slug: main.slug,
      icon: main.icon,
      children: all
        .filter((c) => String(c.parent) === String(main._id))
        .map((c) => ({ _id: c._id, name: c.name, slug: c.slug })),
    })),
  );
}

export async function getCategoryBySlug(slug: string) {
  await connectDB();
  return Category.findOne({ slug }).lean();
}