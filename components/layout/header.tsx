"use client";

import { CityPicker, useSearchCity } from "@/features/location/city-picker";
import { ListingSearch } from "@/components/ui/listing-search";
import Link from "next/link";
import { BeezoLogo } from "./beezo-logo";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, FloatButton, Skeleton } from "antd";
import { CategoryBar } from "./category-bar";
import {
  HeartOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { LinkButton } from "@/components/ui/link-button";
import { ChatLink } from "@/features/chat/chat-link";
import { AccountMenu } from "./account-menu";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NotificationBell } from "@/features/notifications/components/notification-bell";


export function Header() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [query, setQuery] = useState("");
  const city = useSearchCity();

  const search = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city !== "All India") params.set("city", city);
    router.push(`/search${params.size ? `?${params}` : ""}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-tile shadow-[0_1px_0_var(--color-line)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-2 py-2 sm:gap-4 sm:px-4 lg:flex-nowrap">
        <div className="max-sm:[&_svg:last-child]:w-16 max-[360px]:[&_svg:last-child]:hidden">
          <BeezoLogo />
        </div>

        {/* Search: location pill + search pill with a round button */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
          className="order-last flex w-full min-w-0 items-center gap-3 lg:order-0 lg:flex-1"
        >
          <div className="w-36 shrink-0 rounded-full border border-line bg-surface px-2 py-1.5 xl:w-60"><CityPicker /></div>
          <div className="flex min-w-0 flex-1 items-center gap-1 rounded-full border border-line bg-surface py-1 pr-1 pl-4 focus-within:border-brand">
            <ListingSearch value={query} onChange={setQuery} city={city} placeholder='Search "Bikes"' />
            <Button type="primary" shape="circle" size="large" htmlType="submit" aria-label="Search" icon={<SearchOutlined />} />
          </div>
        </form>

        {/* Right side: icons with labels under them */}
        <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-6 lg:ml-0">
          <Link href="/wishlist" aria-label="Saved ads" className="flex flex-col items-center text-ink hover:text-brand">
            <HeartOutlined className="text-2xl" />
            <span className="hidden text-xs font-medium text-brand-dark sm:block">Wishlist</span>
          </Link>
          <ChatLink key={user?.id} signedIn={!!user} />

          {loading ? (
            <Skeleton.Avatar active size="small" />
          ) : user ? (
            <AccountMenu user={user} />
          ) : (
            <Link href="/login" aria-label="Login" className="text-xl text-ink hover:text-brand-dark">
              <UserOutlined />
            </Link>
          )}

          <LinkButton href="/post" size="large" shape="round"
            className="border-2! border-brand! bg-surface! font-bold! text-brand-dark! hover:bg-brand-light! max-sm:gap-1! max-sm:px-3! max-sm:text-sm!"
            icon={<PlusOutlined />}>
            Post Ad
          </LinkButton>
          <NotificationBell />
        </div>
      </div>
      <CategoryBar />
      <FloatButton.BackTop visibilityHeight={500} aria-label="Back to top" />
    </header>
  );
}
