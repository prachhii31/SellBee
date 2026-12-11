"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, Tag, Typography } from "antd";
import { EnvironmentOutlined } from "@ant-design/icons";
import { formatPrice, timeAgo } from "@/lib/utils";
import { theme } from "@/config/theme";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import type { AdDTO } from "../ads.types";

/** Posted in the last 24 hours. */
function isNew(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < 24 * 60 * 60 * 1000;
}

export function AdCard({ ad }: { ad: AdDTO }) {
  return (
    <Link href={`/ads/${ad._id}`} className="group block h-full">
      <Card
        hoverable
        className="h-full overflow-hidden border-line! transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
        styles={{ body: { padding: 12 } }}
        cover={
          <div className="relative m-2.5 aspect-[4/3] overflow-hidden rounded-md bg-tile">
            {ad.images[0] && (
              <Image
                src={ad.images[0]}
                alt={ad.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            )}

            {/* Wishlist heart (top right) */}
            <div className="absolute right-2 top-2">
              <WishlistButton adId={ad._id} size="small" />
            </div>

            {/* Status badge (top left): SOLD wins over NEW */}
            {ad.status === "sold" ? (
              <Tag color="red" className="absolute! left-2 top-2">
                SOLD
              </Tag>
            ) : (
              isNew(ad.createdAt) && (
                <Tag color="blue" className="absolute! left-2 top-2">
                  NEW
                </Tag>
              )
            )}

            {/* Photo count (bottom right) */}
            {ad.images.length > 1 && (
              <span className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">
                📷 {ad.images.length}
              </span>
            )}
          </div>
        }
      >
        <Typography.Title level={4} style={{ margin: 0, color: theme.ink, fontWeight: 800 }}>
          {formatPrice(ad.price)}
        </Typography.Title>
        <Typography.Paragraph ellipsis={{ rows: 1 }} style={{ margin: "4px 0 8px" }} type="secondary">
          {ad.title}
        </Typography.Paragraph>
        <div className="flex justify-between text-xs text-muted">
          <span className="truncate">
            <EnvironmentOutlined /> {ad.location.city}, {ad.location.state}
          </span>
          <span className="shrink-0">{timeAgo(ad.createdAt)}</span>
        </div>
      </Card>
    </Link>
  );
}
