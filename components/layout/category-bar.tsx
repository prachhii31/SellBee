"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { Dropdown } from "antd";
import { MenuOutlined } from "@ant-design/icons";
import { useFetch } from "@/hooks/use-fetch";
import type { CategoryDTO } from "@/features/categories/categories.types";

/** Second header row: "All categories" menu, quick category chips and today's date. */
export function CategoryBar() {
  const { data: categories = [] } = useFetch<CategoryDTO[]>("/api/categories");

  return (
    <div className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
        <Dropdown
          trigger={["click"]}
          menu={{
            items: categories.map((c) => ({
              key: c._id,
              label: <Link href={`/search?category=${c.slug}`}>{c.name}</Link>,
            })),
          }}
        >
          <button
            type="button"
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2 text-sm font-bold tracking-wide text-white uppercase transition-colors hover:bg-brand-hover"
          >
            <MenuOutlined /> All categories
          </button>
        </Dropdown>

        <nav className="flex flex-1 gap-2 overflow-x-auto [scrollbar-width:none]">
          {categories.map((c) => (
            <Link
              key={c._id}
              href={`/search?category=${c.slug}`}
              className="shrink-0 rounded-full border border-line px-4 py-1.5 text-sm text-ink transition-colors hover:border-brand hover:text-brand"
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <span suppressHydrationWarning className="hidden shrink-0 border-l border-line pl-4 text-sm text-muted xl:block">
          {dayjs().format("D MMM, YYYY")}
        </span>
      </div>
    </div>
  );
}