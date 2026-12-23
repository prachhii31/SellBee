"use client";

import { Empty } from "antd";
import type { ReactNode } from "react";
import type { AdDTO } from "../ads.types";
import { AdCard } from "./ad-card";

export function AdGrid({ ads, empty, compact }: { compact?: boolean; ads: AdDTO[]; empty?: ReactNode }) {
  if (ads.length === 0) return <Empty className="py-16" description={empty ?? "No ads found"} />;
  return (
    <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${compact ? "xl:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"}`}>
      {ads.map((ad) => (
        <AdCard key={ad._id} ad={ad} />
      ))}
    </div>
  );
}
