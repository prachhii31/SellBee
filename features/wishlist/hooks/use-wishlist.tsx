"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import { useAuth } from "@/features/auth/hooks/use-auth";

type WishlistContextValue = {
  /** False until the saved ids for the current user have loaded. */
  ready: boolean;
  isSaved: (adId: string) => boolean;
  toggle: (adId: string) => Promise<void>;
};

const EMPTY = new Set<string>();

const WishlistContext = createContext<WishlistContextValue | null>(null);

/** Keeps the signed-in user's saved ad ids in memory so every heart icon is in sync. */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  // Saved ids, tagged with the user they belong to so a stale list is never shown after logout/login.
  const [saved, setSaved] = useState<{ userId: string; ids: Set<string> } | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .get<string[]>("/api/wishlist?ids=1")
      .catch(() => [] as string[])
      .then((list) => {
        if (!cancelled) setSaved({ userId: user.id, ids: new Set(list) });
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const loadedForUser = !!user && saved?.userId === user.id;
  const ids = loadedForUser ? saved.ids : EMPTY;
  const ready = !authLoading && (!user || loadedForUser);

  const isSaved = useCallback((adId: string) => ids.has(adId), [ids]);

  const save = useAction(
    (userId: string, adId: string) =>
      api.post<{ adId: string; saved: boolean }>(`/api/wishlist/${adId}`).then((r) => ({ ...r, userId })),
    {
      success: ({ saved }) => (saved ? "Added to wishlist" : "Removed from wishlist"),
      onSuccess: ({ userId, adId, saved: isNowSaved }) =>
        setSaved((prev) => {
          const next = new Set(prev?.userId === userId ? prev.ids : []);
          if (isNowSaved) next.add(adId);
          else next.delete(adId);
          return { userId, ids: next };
        }),
    },
  );

  const toggle = useCallback(
    async (adId: string) => {
      if (!user) {
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      await save.run(user.id, adId);
    },
    [user, router, pathname, save],
  );

  return <WishlistContext value={{ ready, isSaved, toggle }}>{children}</WishlistContext>;
}

export function useWishlist() {
  const ctx = use(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
