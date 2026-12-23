import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Card, Skeleton } from "antd";
import { CalendarOutlined } from "@/components/ui/icons";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { UserAvatar } from "@/components/ui/user-avatar";
import { AdGrid } from "@/features/ads/components/ad-grid";
import { listAdsBySeller } from "@/features/ads/ads.service";
import { getSellerProfile } from "@/features/auth/auth.service";

export async function generateMetadata({ params }: PageProps<"/users/[id]">): Promise<Metadata> {
  const { id } = await params;
  const seller = await getSellerProfile(id);
  return { title: seller ? `${seller.name}'s ads` : "Seller not found" };
}

export default function SellerPage({ params }: PageProps<"/users/[id]">) {
  return (
    <PageContainer>
      <Suspense fallback={<Skeleton active avatar paragraph={{ rows: 8 }} />}>
        <SellerDetails params={params} />
      </Suspense>
    </PageContainer>
  );
}

async function SellerDetails({ params }: { params: PageProps<"/users/[id]">["params"] }) {
  const { id } = await params;
  // Load the seller and their ads at the same time
  const [seller, ads] = await Promise.all([getSellerProfile(id), listAdsBySeller(id, { activeOnly: true })]);
  if (!seller) notFound();

  return (
    <>
      <Card className="mb-8">
        <div className="flex max-[300px]:flex-col items-center gap-4">
          <UserAvatar size={80} name={seller.name} src={seller.avatar} />
          <div>
            <h1 className="market-title">{seller.name}</h1>
            <p className="text-gray-500">
              <CalendarOutlined /> Member since {new Date(seller.createdAt).getFullYear()}
            </p>
            <p className="text-gray-500">
              {ads.length} active {ads.length === 1 ? "ad" : "ads"}
            </p>
          </div>
        </div>
      </Card>

      <PageHeader as="h2" title={`Ads by ${seller.name}`} />
      <AdGrid ads={ads} empty="This seller has no active ads right now" />
    </>
  );
}
