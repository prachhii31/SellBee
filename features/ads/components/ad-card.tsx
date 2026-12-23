"use client";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useState } from "react";
import { specifications } from "@/config/category-fields";
import Link from "next/link";
import Image from "next/image";
import { CrownFilled, EnvironmentOutlined, LeftOutlined, RightOutlined, MessageOutlined, PhoneOutlined } from "@ant-design/icons";
import { formatPrice } from "@/lib/utils";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import type { AdDTO } from "../ads.types";
import { isExpired } from "../ads.utils";

/** Posted in the last 24 hours. */
function isNew(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < 24 * 60 * 60 * 1000;
}

function isCurrent(until?: string | null) {
  return !!until && new Date(until) > new Date();
}

export function AdCard({ ad, recent = false }: { ad: AdDTO; recent?: boolean }) {
  const { user } = useAuth();
  const owner = !!user && user.id === ad.seller?._id;
  const chat = owner ? "/chat?listing=" + ad._id : "/chat?ad=" + ad._id;
  const [photo, setPhoto] = useState(0);
  const current = photo < ad.images.length ? photo : 0;
  const specs = specifications(ad.category?.slug, ad.attributes);
  const highlights = specs.filter(item => ["year", "kmDriven", "ram", "storage", "bhk", "area"].includes(item.key));
  const summary = [...highlights, ...specs.filter(item => !highlights.includes(item))].slice(0, 3);
  const expired = isExpired(ad.expiresAt);
  const live = ad.status === "active" && !expired;
  const featured = live && isCurrent(ad.featuredUntil);
  const elite = live && isCurrent(ad.seller?.eliteSellerUntil);
  const phone = ad.showPhoneNumber && ad.seller?.phone;
  const action = "grid size-9 place-items-center rounded-full bg-[#004792] text-white! hover:bg-blue-900";

  const badge = ad.status === "sold" ? "Sold" : expired ? "Expired"
    : featured ? "Featured" : isNew(ad.createdAt) ? "New" : null;
  const posted = new Date(ad.createdAt);
  const date = posted.toDateString() === new Date().toDateString()
    ? "Today" : posted.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <article className={`group relative flex h-full flex-col motion-safe:hover:-translate-y-1 min-w-0 overflow-hidden border bg-white shadow-sm transition hover:shadow-md ${elite ? "rounded-md border-[#245bb5]" : "rounded-xl border-line hover:border-brand"}`}>
      <div className="flex flex-1 flex-col">
        <div className={recent ? "relative h-32" : "relative mx-2.5 mt-2.5 aspect-[16/9]"}>
          <div className="absolute inset-0 overflow-hidden bg-tile">
            {ad.images[0] ? (
              <Image src={ad.images[current]} alt="" fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
                className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${ad.status === "sold" || expired ? "opacity-60" : ""}`}
              />
            ) : <span className="grid h-full place-items-center text-sm text-muted">No photo</span>}
            {ad.images.length > 1 && (
              <>
                <span aria-live="polite" className="absolute right-2 bottom-2 rounded bg-black/60 px-2 text-xs text-white">{current + 1}/{ad.images.length}</span>
                {[-1, 1].map(step => (
                  <button key={step} type="button"
                    aria-label={step < 0 ? "Previous photo" : "Next photo"}
                    onClick={() => setPhoto((current + step + ad.images.length) % ad.images.length)}
                    className={`absolute top-1/2 z-10 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/55 text-white transition hover:bg-brand-dark focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0 ${step < 0 ? "left-2" : "right-2"}`}>
                    {step < 0 ? <LeftOutlined /> : <RightOutlined />}
                  </button>
                ))}
              </>
            )}
          </div>
          {badge && (
            <span className={`pointer-events-none absolute left-2 z-10 rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${recent ? "top-full mt-2" : "-bottom-2"} ${
              badge === "Featured" ? "bg-yellow-300 text-black" : badge === "New" ? "bg-brand-dark text-white" : "bg-ink text-white"
            }`}>{badge}</span>
          )}
        </div>
        <div className={`flex flex-1 flex-col gap-1.5 px-3 pb-3 ${recent ? "pt-8" : "pt-4"} ${featured || elite ? "border-l-[5px] border-amber-400" : ""} ${elite ? "bg-linear-to-r from-[#f5faff] to-blue-50" : ""}`}>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xl font-bold text-ink">{formatPrice(ad.price)}{ad.category?.slug.startsWith("jobs-") && " / month"}</p>
            {elite && <time dateTime={ad.createdAt} suppressHydrationWarning className="shrink-0 text-xs text-muted uppercase">{date}</time>}
          </div>
          <Link href={`/ads/${ad._id}`} className="truncate font-medium text-ink after:absolute after:inset-0 group-hover:text-brand-dark" title={ad.title}>{ad.title}</Link>
          <div className="flex min-h-6 gap-1 text-xs text-muted">
            {(summary.length ? summary.map(item => item.text) : [ad.category?.name]).filter(Boolean).map((text, i) => (
              <span key={i} className="truncate rounded bg-gray-100 px-2 py-1">{text}</span>
            ))}
          </div>
          <div className={`mt-auto flex items-center gap-1 pt-1 text-xs text-muted ${elite ? "min-h-9 pr-20" : ""}`}>
            <EnvironmentOutlined />
            <span className="truncate">{[ad.location.city, ad.location.state].filter(Boolean).join(", ")}</span>
            {!elite && <time dateTime={ad.createdAt} suppressHydrationWarning className="ml-auto shrink-0 pl-2">{date}</time>}
          </div>
        </div>
      </div>
      {live && !elite && (
        <Link href={chat} className="relative mx-3 mb-3 flex items-center justify-center gap-2 rounded-lg bg-brand-light py-2 text-sm font-semibold text-brand-dark hover:bg-brand-dark hover:text-white">
          <MessageOutlined /> {owner ? "Buyer chats" : "Chat with seller"}
        </Link>
      )}
      {elite && (
        <>
          <span className="pointer-events-none absolute top-0 right-0 flex items-center gap-1 bg-[#245bb5] py-1 pr-4 pl-6 text-xs font-semibold text-white [clip-path:polygon(0_0,100%_0,100%_100%,14px_100%)]">
            <CrownFilled /> ELITE
          </span>
          <div className="absolute right-3 bottom-3 flex gap-2">
            <Link className={action} href={chat} aria-label={owner ? "Buyer chats" : "Chat with seller"}><MessageOutlined /></Link>
            {!owner && phone && <a className={action} href={`tel:${phone}`} aria-label="Call seller"><PhoneOutlined /></a>}
          </div>
        </>
      )}
      <div className={elite ? "absolute top-7 right-3" : recent ? "absolute top-2 right-2" : "absolute top-4 right-4"}>
        <WishlistButton adId={ad._id} size="large" />
      </div>
    </article>
  );
}
