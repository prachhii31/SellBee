"use client";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useState } from "react";
import { specifications } from "@/config/category-fields";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpOutlined, DownOutlined, CrownFilled, EnvironmentOutlined, LeftOutlined, RightOutlined, MessageOutlined, PhoneOutlined } from "@ant-design/icons";
import { formatPrice } from "@/lib/utils";
import { WishlistButton } from "@/features/wishlist/components/wishlist-button";
import type { AdDTO } from "../ads.types";
import { ListingDetails } from "./listing-details";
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
  const elite = live && (ad.seller?.eliteSeller ?? isCurrent(ad.seller?.eliteSellerUntil));
  const phone = ad.showPhoneNumber && ad.seller?.phone;
  const details = "/ads/" + ad._id;

  const badge = ad.status === "sold" ? "Sold" : expired ? "Expired"
    : featured ? "Featured" : isNew(ad.createdAt) ? "New" : null;
  const posted = new Date(ad.createdAt);
  const date = posted.toDateString() === new Date().toDateString()
    ? "Today" : posted.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <article className="group relative flex h-full min-w-0 flex-col rounded-[32px] border border-line bg-white p-3 shadow-sm transition duration-300 hover:shadow-lg motion-safe:hover:-translate-y-1">
      <div className="flex flex-1 flex-col">
        <div className={recent ? "relative h-32 max-[250px]:h-auto" : "relative aspect-[7/5] max-[250px]:aspect-auto max-[250px]:flex max-[250px]:flex-col"}>
          <div className="absolute inset-0 overflow-hidden rounded-[22px] max-[250px]:relative max-[250px]:aspect-[3/4] bg-tile">
            {ad.images[0] ? (
              <Image src={ad.images[current]} alt={ad.title} fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
                className={`object-cover transition-transform duration-500 motion-safe:group-hover:scale-105 ${ad.status === "sold" || expired ? "opacity-60" : ""}`}
              />
            ) : <span className="grid h-full place-items-center text-sm text-muted">No photo</span>}
            {ad.images.length > 1 && (
              <>
                <span aria-live="polite" className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">{current + 1}/{ad.images.length}</span>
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
          <div className="pointer-events-none absolute top-3 left-3 max-[250px]:static max-[250px]:mt-2 max-[250px]:flex-wrap max-[250px]:flex-row max-[250px]:[&>span]:px-1 flex flex-col items-start gap-1 text-xs font-bold">
            {badge && (
              <span className={`rounded-full px-3 py-1.5 shadow-sm ${
                featured ? "bg-yellow-300 text-black" : live ? "bg-brand-dark text-white" : "bg-ink text-white"
              }`}>{badge}</span>
            )}
            {elite && (
              <span className="flex items-center gap-1 rounded-full bg-blue-950 px-3 py-1.5 text-white">
                <CrownFilled className="text-yellow-300" /> Elite
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 px-2 max-[250px]:px-0 pt-4 pb-5">
          <h3 className="line-clamp-2 text-[clamp(1rem,1.1vw,1.25rem)] leading-snug font-semibold wrap-anywhere text-ink group-hover:text-brand-dark">
            {ad.title}
          </h3>
          <p className="text-[22px] max-[250px]:text-[clamp(13px,9vw,18px)] font-bold tracking-tight text-blue-950">
            {formatPrice(ad.price)}
            {ad.category?.slug.startsWith("jobs-") && <span className="text-sm font-normal text-muted"> / month</span>}
          </p>
          <div className="flex flex-wrap gap-1.5 text-xs font-medium text-brand-dark">
            {(summary.length ? summary.map(item => item.text) : [ad.category?.name]).filter(Boolean).map((text, i) => (
              <span key={i} className="truncate rounded-full bg-brand-light px-2.5 py-1">{text}</span>
            ))}
          </div>
          <div className="mt-auto flex max-[250px]:flex-wrap items-center gap-1 pt-1 text-xs text-muted">
            <EnvironmentOutlined />
            <span className="truncate max-[250px]:whitespace-normal">{[ad.location.city, ad.location.state].filter(Boolean).join(", ")}</span>
            <time dateTime={ad.createdAt} suppressHydrationWarning className="ml-auto shrink-0 pl-1">{date}</time>
          </div>
        </div>
      </div>
      {live && (
        <div className="relative z-10 mx-1 mb-3 flex max-[250px]:flex-col items-center gap-2">
          <Link href={chat} aria-label={owner ? "Buyer chats" : "Chat with seller"} className="flex max-[250px]:w-full min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand-dark px-2 text-center text-sm font-semibold text-white! shadow-sm transition hover:bg-blue-900">
            <MessageOutlined /> <span className="max-[250px]:hidden">{owner ? "Buyer chats" : "Chat with seller"}</span><span className="hidden max-[250px]:inline">Chat</span>
          </Link>
          {!owner && phone && (
            <a href={`tel:${phone}`} aria-label="Call seller" className="grid size-12 shrink-0 place-items-center rounded-full border border-line text-lg text-brand-dark hover:bg-brand-light">
              <PhoneOutlined />
            </a>
          )}
        </div>
      )}
      <details className="group/details relative z-10 border-t border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-2 py-3 font-semibold text-brand-dark [&::-webkit-details-marker]:hidden">
          Details <DownOutlined className="text-xs group-open/details:rotate-180" />
        </summary>
        <div className="px-2 pb-4">
          <ListingDetails ad={ad} />
        </div>
      </details>
      <Link href={details} aria-label={`Open listing for ${ad.title}`}
        className="flex items-center justify-center gap-2 border-t border-line pt-3 pb-1 text-sm font-semibold text-brand-dark after:absolute after:inset-0 after:rounded-[32px] hover:underline">
        Open listing <ArrowUpOutlined rotate={45} />
      </Link>
      <div className="absolute top-6 right-6 max-[250px]:top-3 max-[250px]:right-3 z-10 rounded-full bg-white shadow-sm">
        <WishlistButton adId={ad._id} size="large" />
      </div>
    </article>
  );
}
