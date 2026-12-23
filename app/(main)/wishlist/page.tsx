import { SavedSearches } from "@/features/wishlist/components/saved-searches";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { WishlistView } from "@/features/wishlist/components/wishlist-view";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <PageContainer>
      <PageHeader title="My wishlist" />
      <SavedSearches />
      <WishlistView />
    </PageContainer>
  );
}
