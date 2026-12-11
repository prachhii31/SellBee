"use client";

import { Alert } from "antd";
import { AdGridSkeleton } from "@/components/ui/ad-grid-skeleton";
import { useFetch } from "@/hooks/use-fetch";
import { AdGrid } from "@/features/ads/components/ad-grid";
import type { AdDTO } from "@/features/ads/ads.types";
import { useWishlist } from "../hooks/use-wishlist";

export function WishlistView() {
  const { ready, isSaved } = useWishlist();
  const { data: ads, error } = useFetch<AdDTO[]>("/api/wishlist");

  if (error) return <Alert type="error" title={error} showIcon />;
  if (!ads || !ready) return <AdGridSkeleton count={4} />;

  // Hide ads the user un-hearts on this page right away.
  return <AdGrid ads={ads.filter((a) => isSaved(a._id))} empty="Your wishlist is empty. Tap ♡ on any ad to save it." />;
}
