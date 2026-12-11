import type { Metadata } from "next";
import { PlusOutlined } from "@/components/ui/icons";
import { LinkButton } from "@/components/ui/link-button";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { MyAdsList } from "@/features/ads/components/my-ads-list";

export const metadata: Metadata = { title: "My ads" };

export default function MyAdsPage() {
  return (
    <PageContainer className="max-w-5xl!">
      <PageHeader
        title="My ads"
        extra={
          <LinkButton href="/post" type="primary" icon={<PlusOutlined />}>
            Post new ad
          </LinkButton>
        }
      />
      <MyAdsList />
    </PageContainer>
  );
}
