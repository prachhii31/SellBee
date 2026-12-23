import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageContainer } from "@/components/ui/page-container";
import { AdForm } from "@/features/ads/components/ad-form";
import { PostCategoryPicker } from "@/features/ads/components/post-category-picker";
import { getCurrentUser } from "@/features/auth/auth.service";
import { listCategories } from "@/features/categories/categories.service";

export const metadata: Metadata = { title: "Post Ad" };

export default async function PostAdPage({ searchParams }: PageProps<"/post">) {
  const [{ category }, categories] = await Promise.all([searchParams, listCategories()]);
  const selected = categories.flatMap(c => c.children).find(child => child._id === category);

  if (!selected) {
    return (
      <PageContainer className="max-w-5xl!">
        <PostCategoryPicker categories={categories} />
      </PageContainer>
    );
  }

  if (!(await getCurrentUser())) {
    redirect("/login?next=" + encodeURIComponent("/post?category=" + selected._id));
  }

  return (
    <PageContainer className="max-w-3xl!">
      <AdForm key={selected._id} categories={categories} initialCategory={selected._id} />
    </PageContainer>
  );
}
