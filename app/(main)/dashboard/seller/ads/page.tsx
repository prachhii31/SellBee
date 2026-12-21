import type { Metadata } from "next";
import { PlusOutlined } from "@/components/ui/icons";
import { LinkButton } from "@/components/ui/link-button";
import { MyAdsList } from "@/features/ads/components/my-ads-list";

export const metadata: Metadata = { title: "My ads" };

export default function SellerAdsPage() {
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">My ads</h2>
        <LinkButton href="/post" type="primary" icon={<PlusOutlined />}>Post new ad</LinkButton>
      </div>
      <MyAdsList />
    </>
  );
}