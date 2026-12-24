import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "antd";
import { PageContainer } from "@/components/ui/page-container";
import { AdForm } from "@/features/ads/components/ad-form";
import { getAdById, getListingAddress } from "@/features/ads/ads.service";
import { getSessionUserId } from "@/lib/session";
import { sellerAccess } from "@/features/auth/seller-access";
import { listCategories } from "@/features/categories/categories.service";

export const metadata: Metadata = { title: "Edit ad" };

export default function EditAdPage({ params }: PageProps<"/ads/[id]/edit">) {
  return (
    <PageContainer className="max-w-3xl!">
      <Suspense fallback={<Skeleton active paragraph={{ rows: 14 }} />}>
        <EditAd params={params} />
      </Suspense>
    </PageContainer>
  );
}

async function EditAd({ params }: { params: PageProps<"/ads/[id]/edit">["params"] }) {
  const { id } = await params;
  const userId = await getSessionUserId();
  if (!userId) redirect(`/login?next=/ads/${id}/edit`);
  if (await sellerAccess(userId) !== "approved") redirect("/post");

  const [ad, categories] = await Promise.all([getAdById(id), listCategories()]);
  if (!ad || ad.seller._id !== userId) notFound();

  const privateAddress = await getListingAddress(id, userId);
  return <AdForm ad={ad} categories={categories} privateAddress={privateAddress} />;
}
