import type { Metadata } from "next";
import { WishlistView } from "@/features/wishlist/components/wishlist-view";

export const metadata: Metadata = { title: "Saved ads" };

export default function BuyerSavedPage() {
  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Saved ads</h2>
      <WishlistView />
    </>
  );
}