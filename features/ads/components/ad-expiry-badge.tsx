"use client";

import { Tag } from "antd";
import { daysLeft, isExpired } from "../ads.utils";

/** "Expires in 12 days" (green), "Expires in 2 days" (orange) or "Expired" (red). */
export function AdExpiryBadge({ expiresAt }: { expiresAt?: string }) {
  if (!expiresAt) return null;
  if (isExpired(expiresAt)) return <Tag color="red">EXPIRED</Tag>;

  const days = daysLeft(expiresAt);
  return (
    <Tag color={days <= 3 ? "orange" : "green"}>
      Expires in {days} {days === 1 ? "day" : "days"}
    </Tag>
  );
}
