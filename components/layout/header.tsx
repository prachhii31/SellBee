"use client";

import { CityPicker, useSearchCity } from "@/features/location/city-picker";
import { ListingSearch } from "@/components/ui/listing-search";
import Link from "next/link";
import { BeezoLogo } from "./beezo-logo";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button, FloatButton, Skeleton } from "antd";
import { CategoryBar } from "./category-bar";
import {
  ArrowRightOutlined, CloseOutlined, GlobalOutlined, CustomerServiceOutlined, TagsOutlined, AppstoreOutlined, HeartOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { ChatLink } from "@/features/chat/chat-link";
import { AccountMenu } from "./account-menu";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NotificationBell } from "@/features/notifications/components/notification-bell";


export function Header() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [query, setQuery] = useState("");
  const city = useSearchCity();
  const path = usePathname();
  const home = path === "/";
  const [banner, setBanner] = useState(true);

  const search = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city !== "All India") params.set("city", city);
    router.push(`/search${params.size ? `?${params}` : ""}`);
  };

  return (
    <>
      {home && banner && <div className="max-[300px]:hidden bg-[#092452] text-white">
        <div className="mx-auto flex min-h-12 w-[92%] max-w-[1640px] items-center gap-3 text-sm md:w-[86%] md:text-base">
          <GlobalOutlined className="text-blue-200" />
          <strong>SellBee Marketplace</strong>
          <span className="hidden border-l border-white/40 pl-3 text-blue-100 md:inline">Buy and sell locally across India</span>
          <Link className="ml-auto flex items-center gap-2 font-semibold text-blue-100!" href="/post">Post an ad <ArrowRightOutlined /></Link>
          <button aria-label="Dismiss banner" className="cursor-pointer p-2" onClick={() => setBanner(false)}><CloseOutlined /></button>
        </div>
      </div>}
      <header className="sticky top-0 z-50 max-[300px]:relative bg-white shadow-[0_4px_14px_#09245214]">
        <div className="mx-auto flex min-h-17 max-w-[1940px] max-[300px]:flex-col max-[300px]:gap-2 max-[300px]:px-1 flex-wrap items-center justify-between gap-3 px-4 py-2 text-brand-dark lg:min-h-[84px] lg:px-5 xl:px-8">
          <div className="max-[365px]:[&_img]:h-7!"><BeezoLogo /></div>
          <nav className="order-last max-[250px]:flex-col max-[250px]:gap-1 max-[300px]:whitespace-normal [&_a]:text-brand-dark! flex w-full items-center justify-between gap-3 whitespace-nowrap text-sm font-semibold lg:order-none lg:w-auto lg:text-[16px] xl:gap-8 2xl:gap-11">
            <Link href="/search">Products</Link>
            <CategoryBar inline />
            <Link className="hidden sm:block" href="/search?sort=newest">New arrivals</Link>
            <Link className="hidden items-center gap-2 xl:flex" href="/my-ads"><AppstoreOutlined /> My ads</Link>
            <Link className="hidden items-center gap-2 2xl:flex" href="/search?sort=price_asc"><TagsOutlined /> Deals</Link>
            <Link href="/post">Post an ad</Link>
          </nav>
          <div className="flex items-center gap-2 text-xl max-[200px]:flex-wrap max-[200px]:justify-center max-[200px]:gap-1 sm:gap-4 xl:gap-6 [&_a]:text-brand-dark [&_.anticon]:text-[20px]">
            <Link aria-label="Search" href="/search"><SearchOutlined /></Link>
            <div className="hidden w-38 rounded-full border border-line bg-white px-1 py-1 shadow-xs sm:block"><CityPicker /></div>
            <NotificationBell />
            <div className="[&_a>span:last-child]:hidden"><ChatLink key={user?.id} signedIn={!!user} /></div>
            <Link href="/wishlist" aria-label="Wishlist"><HeartOutlined /></Link>
            <Link className="hidden xl:block" href="/help" aria-label="Help"><CustomerServiceOutlined /></Link>
            {loading ? <Skeleton.Avatar active /> : user ? <AccountMenu user={user} /> :
              <Link href="/login" aria-label="Login" className="grid size-10 place-items-center rounded-full bg-brand-dark text-white!"><UserOutlined /></Link>}
          </div>
        </div>
      </header>
      {!home && path !== "/chat" && (
        <div className="market-band max-[300px]:px-1 px-3 py-5 md:py-7">
          <form className="mx-auto flex max-w-3xl max-[300px]:flex-col max-[300px]:rounded-2xl max-[300px]:gap-1 max-[300px]:[&>*]:w-full! max-[300px]:[&>*]:border-0 items-center rounded-full bg-white p-1.5 shadow-lg" onSubmit={e => { e.preventDefault(); search(); }}>
            <div className="w-28 shrink-0 border-r border-line sm:hidden"><CityPicker /></div>
            <div className="flex min-w-0 flex-1 sm:px-4 [&_.ant-select]:text-[16px]">
              <ListingSearch value={query} onChange={setQuery} city={city} placeholder="Search listings..." />
            </div>
            <Button type="primary" shape="round" size="large" htmlType="submit" aria-label="Search listings" icon={<SearchOutlined />} className="bg-brand-dark!">
              <span className="hidden max-[300px]:inline sm:inline">Search</span>
            </Button>
          </form>
        </div>
      )}
      {home && <>
        <FloatButton.BackTop visibilityHeight={500} aria-label="Back to top" style={{ bottom: 104 }} />
        <Link href="/help" className="fixed right-5 bottom-6 z-40 flex items-center gap-2 rounded-full bg-blue-950 px-5 py-4 font-bold text-white! shadow-lg hover:bg-brand-dark max-sm:hidden">
          <CustomerServiceOutlined /> Help
        </Link>
      </>}
    </>
  );
}
