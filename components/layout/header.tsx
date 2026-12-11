"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Dropdown, Skeleton } from "antd";
import {
  BellOutlined,
  DownOutlined,
  EnvironmentFilled,
  HeartOutlined,
  LogoutOutlined,
  PlusCircleOutlined,
  ProfileOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { LinkButton } from "@/components/ui/link-button";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useAuth } from "@/features/auth/hooks/use-auth";

const CITIES = ["All India", "Bangalore", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Kolkata"];

export function Header() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All India");

  const search = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city !== "All India") params.set("city", city);
    router.push(`/search${params.size ? `?${params}` : ""}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3 md:flex-nowrap">
        {/* Logo: mascot + two-tone name */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image src="/logo.png" alt="" width={44} height={44} priority />
          <span className="text-2xl font-extrabold tracking-tight">
            <span className="text-ink">Sell</span> <span className="text-brand">Bee</span>
          </span>
        </Link>

        {/* Search pill with yellow button inside */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
          className="order-last flex w-full items-center gap-2 rounded-full border border-line bg-white py-1 pr-1 pl-4 shadow-sm md:order-0 md:mx-4 md:flex-1"
        >
          <SearchOutlined className="text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for mobiles, cars, fashion and more..."
            aria-label="Search ads"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />
          <Button type="primary" htmlType="submit" shape="round">
            Search
          </Button>
        </form>

        {/* Right side */}
        <div className="ml-auto flex shrink-0 items-center gap-4 md:ml-0">
          <Dropdown
            trigger={["click"]}
            menu={{
              items: CITIES.map((c) => ({ key: c, label: c })),
              onClick: ({ key }) => setCity(key),
            }}
          >
            <button type="button" className="hidden cursor-pointer items-center gap-1.5 text-sm font-medium lg:flex">
              <EnvironmentFilled /> {city} <DownOutlined className="text-[10px]" />
            </button>
          </Dropdown>

          <span className="hidden h-6 w-px bg-line lg:block" />

          <Link href="/wishlist" aria-label="Wishlist" className="text-xl text-ink hover:text-brand-dark">
            <HeartOutlined />
          </Link>
          <button type="button" aria-label="Notifications" className="hidden cursor-pointer text-xl sm:block">
            <BellOutlined />
          </button>

          {loading ? (
            <Skeleton.Avatar active size="small" />
          ) : user ? (
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  { key: "name", label: <strong>{user.name}</strong>, disabled: true },
                  { type: "divider" },
                  { key: "my-ads", icon: <ProfileOutlined />, label: <Link href="/my-ads">My ads</Link> },
                  { key: "wishlist", icon: <HeartOutlined />, label: <Link href="/wishlist">Wishlist</Link> },
                  { type: "divider" },
                  {
                    key: "logout",
                    icon: <LogoutOutlined />,
                    label: "Logout",
                    onClick: async () => {
                      await logout();
                      router.push("/");
                      router.refresh();
                    },
                  },
                ],
              }}
            >
              <button type="button" className="cursor-pointer" aria-label="Account menu">
                <UserAvatar size="small" name={user.name} src={user.avatar} />
              </button>
            </Dropdown>
          ) : (
            <Link href="/login" aria-label="Login" className="text-xl text-ink hover:text-brand-dark">
              <UserOutlined />
            </Link>
          )}

          <LinkButton href="/post" type="primary" shape="round" size="large" icon={<PlusCircleOutlined />}>
            Sell Now
          </LinkButton>
        </div>
      </div>
    </header>
  );
}
