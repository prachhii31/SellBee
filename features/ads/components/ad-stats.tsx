"use client";

import { useEffect, useRef, useState } from "react";
import { EyeOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";

type Stats = { views: number };
const POLL_MS = 15_000; // refresh every 15 seconds

export function ViewsCount({ adId, initial }: { adId: string; initial: number }) {
  const [{ views }, setStats] = useState<Stats>({ views: initial });
  const counted = useRef(false);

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

  return (
    <span>
      <EyeOutlined /> {views} views
    </span>
  );
}
