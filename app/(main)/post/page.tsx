import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { User } from "@/features/auth/user.model";
import { sellerAccess } from "@/features/auth/seller-access";
import { PageContainer } from "@/components/ui/page-container";
import { AdForm } from "@/features/ads/components/ad-form";
import { PostCategoryPicker } from "@/features/ads/components/post-category-picker";
import { getCurrentUser } from "@/features/auth/auth.service";
import { listCategories } from "@/features/categories/categories.service";

export const metadata: Metadata = { title: "Post Ad" };

async function requestApproval() {
  "use server";
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/post");
  await User.updateOne(
    { _id: user.id, deletedAt: null, isBlocked: { $ne: true }, sellerAccess: { $in: [null, "none", "denied"] } },
    { $set: { sellerAccess: "pending" } },
  );
  revalidatePath("/post");
}

export default async function PostAdPage({ searchParams }: PageProps<"/post">) {
  const { category } = await searchParams;
  const user = await getCurrentUser();
  const next = typeof category === "string" ? "/post?category=" + encodeURIComponent(category) : "/post";
  if (!user) redirect("/login?next=" + encodeURIComponent(next));
  const access = await sellerAccess(user.id);
  if (access !== "approved") {
    const pending = access === "pending";
    return <PageContainer className="max-w-xl!">
      <section className="market-panel my-10 p-8">
        <h1 className="market-title">{pending ? "Seller approval pending" : access === "denied" ? "Seller access denied" : "Start selling on SellBee"}</h1>
        <p className="my-5 text-muted">{pending
          ? "Your request is with the admin team. Check back here to post once approved."
          : "An admin must approve your account before you can upload photos, post, edit or renew listings."}</p>
        {pending ? <Link href={next} prefetch={false} className="text-brand underline">Check status</Link> :
          <form action={requestApproval}><button className="cursor-pointer rounded-full bg-brand-dark px-5 py-3 text-white">
            {access === "denied" ? "Request another review" : "Request seller access"}
          </button></form>}
      </section>
    </PageContainer>;
  }
  const categories = await listCategories();
  const selected = categories.flatMap(c => c.children).find(child => child._id === category);

  if (!selected) {
    return (
      <PageContainer className="max-w-5xl!">
        <PostCategoryPicker categories={categories} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-3xl!">
      <AdForm key={selected._id} categories={categories} initialCategory={selected._id} />
    </PageContainer>
  );
}
