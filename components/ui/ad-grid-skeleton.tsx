"use client";

import { Skeleton } from "antd";

export function AdGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-[32px] border border-line bg-white p-3">
          <div className="mb-4 aspect-[7/5] rounded-[22px] bg-tile motion-safe:animate-pulse" />
          <Skeleton active paragraph={{ rows: 4 }} />
        </div>
      ))}
    </div>
  );
}
