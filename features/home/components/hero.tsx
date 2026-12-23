"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AppstoreOutlined, ArrowRightOutlined, FileAddOutlined, SafetyOutlined, SearchOutlined, UserOutlined } from "@ant-design/icons";
import { DEFAULT_CATEGORIES } from "@/config/constants";
import { ListingSearch } from "@/components/ui/listing-search";
import { CityPicker, useSearchCity } from "@/features/location/city-picker";

const photos = [
  ["electronics", "Electronics"], ["fashion", "Fashion"], ["furniture", "Furniture"],
  ["cars", "Cars"], ["mobiles", "Mobile phones"], ["bikes", "Bikes"],
];
const allPhotos = [
  ...photos,
  ...DEFAULT_CATEGORIES.filter(c => !photos.some(([slug]) => slug === c.slug))
    .map(c => [c.slug, c.name]),
];

export function Hero({ maxAdImages, adExpiryDays }: { maxAdImages: number; adExpiryDays: number }) {
  const router = useRouter();
  const city = useSearchCity();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="relative isolate bg-linear-to-b from-[#0b4295] via-[#145ac5] to-[#4289ed] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 size-[77vw] -translate-1/2 rounded-full border border-white/10" />
        <div className="absolute top-1/2 left-1/2 size-[52vw] -translate-1/2 rounded-full border border-white/10" />
        <div className="absolute -top-42 -right-20 size-[31vw] rounded-full border border-white/10" />
        <div className="absolute top-[39%] left-1/2 h-[65vw] w-[135vw] -translate-x-1/2 rounded-[50%] border-2 border-white/10 p-[5vw]">
          <div className="size-full rounded-[50%] border-2 border-dashed border-white/10" />
        </div>
      </div>
      <div className="mx-auto w-[92%] max-w-[1640px] pt-6 pb-10 md:w-[86%] md:pt-10">
        <div className="flex items-center justify-between gap-3 max-[300px]:flex-col text-sm md:text-base">
          <span className="hidden items-center gap-2 sm:flex"><SafetyOutlined /><strong>SellBee</strong><span className="hidden text-blue-100 lg:inline">&middot; Local classifieds across India</span></span>
          <div className="w-34 max-w-full rounded-full bg-white text-ink sm:hidden"><CityPicker /></div>
          <div className="flex gap-3 font-semibold max-[300px]:hidden">
            <Link href="/post" className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-brand-dark!"><FileAddOutlined /> Post an ad <ArrowRightOutlined /></Link>
            <Link href="/my-ads" className="hidden items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-white! sm:flex"><UserOutlined /> My listings <ArrowRightOutlined /></Link>
          </div>
        </div>
        <h1 className="mt-6 max-[250px]:text-[22px] text-center text-[clamp(2rem,3.1vw,3.65rem)] leading-[1.1] font-extrabold tracking-[-.045em]">Buy and sell locally with SellBee</h1>
        <p className="mt-3 text-center text-[clamp(1rem,1.1vw,1.22rem)] text-blue-50">Find deals nearby or give something you own a new home.</p>
        <form onSubmit={e => {
          e.preventDefault();
          const params = new URLSearchParams();
          if (category) params.set("category", category);
          if (query.trim()) params.set("q", query.trim());
          if (city !== "All India") params.set("city", city);
          router.push("/search?" + params);
        }} className="mx-auto mt-6 flex max-w-[960px] max-[300px]:flex-col max-[300px]:rounded-2xl max-[300px]:[&>*]:w-full max-[300px]:[&>*]:mx-0 max-[300px]:[&_label_.anticon]:hidden flex-wrap items-center rounded-[30px] bg-white p-1.5 text-ink shadow-lg md:flex-nowrap md:rounded-full">
          <label className="mx-3 flex w-full items-center gap-2 border-b border-line py-2 font-semibold md:mx-0 md:h-14 md:w-55 md:border-r md:border-b-0 md:px-4">
            <AppstoreOutlined className="rounded-lg bg-brand-light p-2 text-brand-dark" />
            <select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)} className="min-w-0 flex-1 cursor-pointer truncate bg-white text-[16px]">
              <option value="">All Categories</option>
              {DEFAULT_CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <div className="flex min-w-0 flex-1 px-2 [&_.ant-select]:text-[17px]">
            <ListingSearch value={query} onChange={setQuery} city={city} category={category} placeholder="Search cars, phones, furniture..." />
          </div>
          <button aria-label="Search listings" className="flex h-12 max-[250px]:px-1 max-[250px]:text-sm max-[250px]:gap-1 cursor-pointer items-center justify-center gap-3 rounded-full bg-brand-dark px-5 text-[19px] font-bold text-white hover:bg-brand-hover md:h-[58px] md:px-9">
            <SearchOutlined /><span className="hidden max-[300px]:block sm:block">Search</span>
          </button>
        </form>
        <div className="mx-auto mt-8 grid max-w-[1156px] grid-cols-2 max-[250px]:grid-cols-1 gap-y-4 border-t border-white/25 pt-6 sm:grid-cols-4 sm:divide-x sm:divide-white/30">
          {[[DEFAULT_CATEGORIES.length, "Categories"], [maxAdImages, "Photos per ad"], [adExpiryDays, "Days per listing"], ["Direct", "Seller chat"]].map(([value, label]) => (
            <div key={label} className="flex flex-wrap items-center justify-center gap-x-2 text-xs font-bold text-blue-100 uppercase lg:text-base">
              <strong className="text-[20px] tracking-tight text-white normal-case lg:text-[26px]">{value}</strong>{label}
            </div>
          ))}
        </div>
        <div className="mt-10 mb-6 flex max-[340px]:flex-col max-[340px]:text-center items-center justify-between gap-3 md:mt-11 md:mb-8">
          <h2 className="flex items-center gap-3 text-[clamp(1.25rem,1.7vw,1.95rem)] leading-tight tracking-tight">Trending on SellBee
            <span className="hidden rounded-full border border-white/30 bg-white/15 px-3 py-1 text-base font-semibold tracking-normal lg:inline">&#10023; Popular categories</span>
          </h2>
          <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="flex min-w-0 cursor-pointer items-center gap-2 text-sm font-semibold sm:text-[17px]">{expanded ? "Show less" : "View all categories"} <ArrowRightOutlined rotate={expanded ? -90 : 0} /></button>
        </div>
        <div className="grid grid-cols-2 max-[300px]:grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-6 xl:gap-5">
          {(expanded ? allPhotos : photos).map(([slug, name]) => (
            <Link key={slug} prefetch={false} href={"/search?category=" + slug} className="group relative aspect-square overflow-hidden rounded-[20px] bg-brand-light shadow-md">
              <Image src={"/categories/home-" + slug + ".jpg"} alt="" fill sizes="(max-width:640px) 46vw,(max-width:1024px) 30vw, 15vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
              <span className="absolute inset-x-2 bottom-2 rounded-[15px] border border-blue-200 bg-blue-50 px-1 py-2.5 text-center text-base font-bold tracking-tight text-blue-950 xl:inset-x-3 xl:bottom-3 xl:text-[16px]">{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
