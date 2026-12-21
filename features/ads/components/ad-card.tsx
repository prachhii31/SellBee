"use client";

import { specifications } from "@/config/category-fields";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, timeAgo } from "@/lib/utils";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import type { AdDTO } from "../ads.types";
import { isExpired } from "../ads.utils";

/** Posted in the last 24 hours. */
function isNew(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < 24 * 60 * 60 * 1000;
}

/** Small square label on the photo (SOLD / EXPIRED / NEW). */
function Badge({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`absolute top-2 left-2 rounded-sm px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] uppercase ${
        dark ? "bg-ink text-white" : "bg-surface/90 text-ink"
      }`}
    >
      {children}
    </span>
  );
}

/** Listing tile: photo on a beige tile, then title, a muted meta line and the price. */
export function AdCard({ ad }: { ad: AdDTO }) {
  const specs = specifications(ad.category?.slug, ad.attributes);
  const highlights = specs.filter(item => ["year", "kmDriven", "ram", "storage", "bhk", "area"].includes(item.key));
  const summary = [...highlights, ...specs.filter(item => !highlights.includes(item))].slice(0, 3);
  const expired = isExpired(ad.expiresAt);

  return (
    <Link href={`/ads/${ad._id}`} className="group block h-full">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-tile">
        {ad.images[0] && (
          <Image
            src={ad.images[0]}
            alt={ad.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
              ad.status === "sold" || expired ? "opacity-60" : ""
            }`}
          />
        )}

        {/* Wishlist heart (top right) */}
        <div className="absolute top-2 right-2">
          <WishlistButton adId={ad._id} size="small" />
        </div>

        {/* Status badge (top left): SOLD, then EXPIRED, then NEW */}
        {ad.status === "sold" ? (
          <Badge dark>Sold</Badge>
        ) : expired ? (
          <Badge>Expired</Badge>
        ) : (
          isNew(ad.createdAt) && <Badge>New</Badge>
        )}

        {/* Photo count (bottom right) */}
        {ad.images.length > 1 && (
          <span className="absolute right-2 bottom-2 rounded-sm bg-ink/70 px-1.5 py-0.5 text-[11px] text-white">
            1/{ad.images.length}
          </span>
        )}
      </div>

      <div className="mt-2.5">
        <p className="truncate text-[15px] font-medium text-ink group-hover:underline">{ad.title}</p>
        {summary.length > 0 && (
          <p className="mt-1 truncate text-sm text-ink">{summary.map(item => item.text).join(" · ")}</p>
        )}
        <p className="mt-0.5 truncate text-xs text-muted">
          {ad.location.city} • {timeAgo(ad.createdAt)}
        </p>
        <p className="mt-1 font-serif text-lg text-ink">{formatPrice(ad.price)}{ad.category?.slug.startsWith("jobs-") && " / month"}</p>
      </div>
    </Link>
  );
}
