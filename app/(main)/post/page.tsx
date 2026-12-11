import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "antd";
import { PageContainer } from "@/components/ui/page-container";
import { AdForm } from "@/features/ads/components/ad-form";
import { listCategories } from "@/features/categories/categories.service";

export const metadata: Metadata = { title: "Post an ad" };

// Signed-out visitors are redirected to /login by proxy.ts.
export default function PostAdPage() {
  return (
    <PageContainer className="max-w-3xl!">
      <Suspense fallback={<Skeleton active paragraph={{ rows: 14 }} />}>
        <PostAdForm />
      </Suspense>
    </PageContainer>
  );
}

async function PostAdForm() {
  await connection();
  return <AdForm categories={await listCategories()} />;
}
