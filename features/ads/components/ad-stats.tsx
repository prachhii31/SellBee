"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CommentOutlined, EyeOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";

type Stats = { views: number; commentsCount: number };
type AdStatsValue = Stats & { addComments: (n: number) => void };

const AdStatsContext = createContext<AdStatsValue | null>(null);
const POLL_MS = 15_000; // refresh every 15 seconds

/** Holds the ad's live counters, counts this visit, and refreshes while the tab is open. */
export function AdStatsProvider({ adId, initial, children }: { adId: string; initial: Stats; children: ReactNode }) {
  const [stats, setStats] = useState<Stats>(initial);
  const counted = useRef(false);

  const addComments = useCallback(
    (n: number) => setStats((s) => ({ ...s, commentsCount: Math.max(0, s.commentsCount + n) })),
    [],
  );

  useEffect(() => {
    if (!counted.current) {
      counted.current = true; // stops the double call in development
      api.post<Stats>(`/api/ads/${adId}/view`).then(setStats).catch(() => {});
    }
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      api.get<Stats>(`/api/ads/${adId}/view`).then(setStats).catch(() => {});
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [adId]);

  return <AdStatsContext value={{ ...stats, addComments }}>{children}</AdStatsContext>;
}

export function useAdStats() {
  const ctx = use(AdStatsContext);
  if (!ctx) throw new Error("useAdStats must be used inside <AdStatsProvider>");
  return ctx;
}

export function ViewsCount() {
  const { views } = useAdStats();
  return (
    <span>
      <EyeOutlined /> {views} views
    </span>
  );
}

export function CommentsCount() {
  const { commentsCount } = useAdStats();
  return (
    <span>
      <CommentOutlined /> {commentsCount} comments
    </span>
  );
}
