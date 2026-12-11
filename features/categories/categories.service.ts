import "server-only";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import { Category } from "./category.model";
import type { CategoryDTO } from "./categories.types";

export async function listCategories(): Promise<CategoryDTO[]> {
  await connectDB();
  const categories = await Category.find().sort({ order: 1, name: 1 }).select("name slug icon").lean();
  return serialize<CategoryDTO[]>(categories);
}

export async function getCategoryBySlug(slug: string) {
  await connectDB();
  return Category.findOne({ slug }).lean();
}
