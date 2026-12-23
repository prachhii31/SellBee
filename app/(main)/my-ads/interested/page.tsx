import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/page-container";
import { InterestedBuyers } from "@/features/interest/components/interested-buyers";

export const metadata: Metadata = { title: "Interested buyers" };

export default function InterestedBuyersPage() {
  return (
    <PageContainer className="max-w-5xl!">
      <h1 className="market-title mb-6">Interested buyers</h1>
      <InterestedBuyers />
    </PageContainer>
  );
}
