"use client";

import { useState } from "react";
import Link from "next/link";
import { Modal } from "antd";
import { RightOutlined } from "@ant-design/icons";
import { CategoryThumb } from "@/components/ui/category-thumb";
import type { CategoryDTO } from "../categories.types";

/** One item in the popup: round circle + name underneath. */
function PopupItem({ href, label, onClick, children }: {
  href: string; label: string; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <Link href={href} onClick={onClick} className="group flex flex-col items-center text-center">
      <div className="relative flex h-22 w-22 items-center justify-center overflow-hidden rounded-md bg-tile transition-transform group-hover:scale-105">
        {children}
      </div>
      <p className="mt-2 text-xs font-medium leading-tight text-ink">{label}</p>
    </Link>
  );
}
function totalCount(c: CategoryDTO, counts: Record<string, number>) {
  return c.children.reduce((sum, s) => sum + (counts[s._id] ?? 0), counts[c._id] ?? 0);
}
export function PopularCategories({
  categories,
  counts,
}: {
  categories: CategoryDTO[];
  counts: Record<string, number>;
}) {
  // Which category's popup is open (null = closed)
  const [open, setOpen] = useState<CategoryDTO | null>(null);
  const close = () => setOpen(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((c) => (
          <button
            key={c._id}
            type="button"
            onClick={() => setOpen(c)}
            className="group flex cursor-pointer flex-col items-center gap-3 rounded-md bg-tile px-3 py-6 transition-colors hover:bg-[#ddd8ce]"
          >
            <div className="flex h-16 w-16 items-center justify-center transition-transform group-hover:scale-110">
              <CategoryThumb
                slug={c.slug}
                icon={c.icon}
                className="h-16 w-16"
                iconClassName="text-4xl text-brand-dark!"
              />
            </div>
            <div className="text-center">
              <p className="font-medium text-ink">{c.name}</p>
              <p className="text-xs text-muted">{totalCount(c, counts).toLocaleString("en-IN")} items</p>
            </div>
          </button>
        ))}
      </div>

      <Modal
        open={!!open}
        onCancel={close}
        footer={null}
        width={460}
        centered
        styles={{ body: { maxHeight: "75vh", overflowY: "auto", padding: "24px 8px" } }}
      >
        {open && (
          <div className="grid grid-cols-3 gap-x-4 gap-y-6">
            {open.children.map((sub) => (
              <PopupItem key={sub._id} href={`/search?category=${sub.slug}`} label={`${sub.name} (${counts[sub._id] ?? 0})`} onClick={close}>
                <CategoryThumb slug={open.slug} icon={open.icon} className="h-16 w-16" iconClassName="text-3xl text-brand!" />
              </PopupItem>
            ))}

            {/* Last circle: View All → whole category */}
            <PopupItem href={`/search?category=${open.slug}`} label={`View All (${totalCount(open, counts)})`} onClick={close}>
              <RightOutlined className="text-2xl text-ink!" />
            </PopupItem>
          </div>
        )}
      </Modal>
    </>
  );
}