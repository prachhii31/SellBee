"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Menu, type MenuProps } from "antd";
import {
  AppstoreOutlined, DashboardOutlined, HeartOutlined, HistoryOutlined, LogoutOutlined, PlusOutlined,
  ProfileOutlined, SearchOutlined, SettingOutlined, ShopOutlined, ShoppingOutlined, SwapOutlined,
  TeamOutlined, UserOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/features/auth/hooks/use-auth";

type NavLink = { href: string; label: string; icon: ReactNode };
type NavSection = { label?: string; links: NavLink[] };
type Variant = "admin" | "seller" | "buyer";

const NAV: Record<Variant, { title: string; sections: NavSection[] }> = {
  admin: {
    title: "Admin dashboard",
    sections: [
      { links: [{ href: "/admin", label: "Overview", icon: <DashboardOutlined /> }] },
      {
        label: "Users",
        links: [
          { href: "/admin/buyers", label: "Buyers", icon: <TeamOutlined /> },
          { href: "/admin/sellers", label: "Sellers", icon: <ShopOutlined /> },
        ],
      },
      { label: "Ads", links: [{ href: "/admin/ads", label: "All ads", icon: <AppstoreOutlined /> }] },
      // Next modules add their pages here: Moderation, Reports, Categories, Payments, Analytics…
      {
        label: "System",
        links: [
          { href: "/admin/settings", label: "Site settings", icon: <SettingOutlined /> },
          { href: "/admin/activity", label: "Activity log", icon: <HistoryOutlined /> },
        ],
      },
    ],
  },
  seller: {
    title: "Seller dashboard",
    sections: [
      {
        links: [
          { href: "/dashboard/seller", label: "Overview", icon: <DashboardOutlined /> },
          { href: "/dashboard/seller/ads", label: "My ads", icon: <ProfileOutlined /> },
          { href: "/post", label: "Post new ad", icon: <PlusOutlined /> },
          { href: "/profile", label: "Profile", icon: <UserOutlined /> },
          { href: "/dashboard/buyer", label: "Switch to buying", icon: <SwapOutlined /> },
        ],
      },
    ],
  },
  buyer: {
    title: "Buyer dashboard",
    sections: [
      {
        links: [
          { href: "/dashboard/buyer", label: "Overview", icon: <DashboardOutlined /> },
          { href: "/dashboard/buyer/saved", label: "Saved ads", icon: <HeartOutlined /> },
          { href: "/search", label: "Browse ads", icon: <SearchOutlined /> },
          { href: "/profile", label: "Profile", icon: <UserOutlined /> },
          { href: "/dashboard/seller", label: "Switch to selling", icon: <SwapOutlined /> },
        ],
      },
    ],
  },
};

const toItem = (l: NavLink) => ({ key: l.href, icon: l.icon, label: <Link href={l.href}>{l.label}</Link> });

export function DashboardShell({ variant, name, children }: { variant: Variant; name: string; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { title, sections } = NAV[variant];
  const links = sections.flatMap((s) => s.links);

  // Sections with a label become titled groups in the sidebar.
  const menuItems = sections.flatMap<NonNullable<MenuProps["items"]>[number]>((s) =>
    s.label ? [{ type: "group" as const, label: s.label, children: s.links.map(toItem) }] : s.links.map(toItem),
  );

  // The longest matching link is the active one (so "Overview" isn't lit on /admin/ads).
  const active = links
    .map((l) => l.href)
    .filter((h) => pathname === h || pathname.startsWith(`${h}/`))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between rounded-lg bg-brand px-5 py-3 text-white">
        <h1 className="flex items-center gap-2 text-lg font-semibold">
          {variant === "buyer" ? <ShoppingOutlined /> : <ShopOutlined />} {title}
        </h1>
        <span className="text-sm">Hello, {name}</span>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <aside className="shrink-0 rounded-lg border border-line bg-surface md:w-56">
          <Menu
            mode="inline"
            className="border-none! bg-transparent!"
            selectedKeys={active ? [active] : []}
            items={[
              ...(menuItems ?? []),
              { type: "divider" as const },
              {
                key: "logout",
                icon: <LogoutOutlined />,
                label: "Logout",
                onClick: async () => {
                  await logout();
                  router.push("/");
                },
              },
            ]}
          />
        </aside>
        <section className="min-w-0 flex-1 rounded-lg border border-line bg-surface p-5">{children}</section>
      </div>
    </div>
  );
}
