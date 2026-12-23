"use client";

import Link from "next/link";
import { useState } from "react";
import { Modal } from "antd";
import { RightOutlined } from "@ant-design/icons";
import { CategoryThumb } from "@/components/ui/category-thumb";
import type { CategoryDTO } from "@/features/categories/categories.types";

export function PostCategoryPicker({ categories }: { categories: CategoryDTO[] }) {
  const [active, setActive] = useState<CategoryDTO>();
  return (
    <section>
      <h1 className="market-title">Post your ad</h1>
      <h2 className="mt-3 mb-6 text-lg font-medium text-muted">Choose a category</h2>
      {!categories.length && <p className="market-panel p-5">No categories available yet.</p>}
      <div className="grid grid-cols-2 max-[300px]:grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {categories.map(category => (
          <button key={category._id} type="button" aria-haspopup="dialog"
            onClick={() => setActive(category)}
            className="group relative grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-[22px] bg-brand-light shadow-md transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
            <CategoryThumb slug={category.slug} icon={category.icon} size={480}
              className="absolute inset-0 size-full transition-transform duration-500 motion-safe:group-hover:scale-105"
              iconClassName="text-4xl text-brand-dark" />
            <span className="absolute inset-x-2 bottom-2 rounded-2xl border border-blue-200 bg-blue-50 px-1 py-2.5 text-base font-bold tracking-tight text-blue-950 group-hover:bg-white sm:inset-x-3 sm:bottom-3 sm:text-lg">
              {category.name}
            </span>
          </button>
        ))}
      </div>
      <Modal title={active?.name} open={!!active} onCancel={() => setActive(undefined)} footer={null}>
        <ul className="mt-4 max-h-[60dvh] space-y-2 overflow-y-auto">
          {active?.children.map(child => (
            <li key={child._id}>
              <Link href={"/post?category=" + child._id} prefetch={false}
                className="flex items-center justify-between rounded-2xl bg-blue-50 px-5 py-4 font-semibold text-brand-dark! hover:bg-blue-100">
                {child.name} <RightOutlined />
              </Link>
            </li>
          ))}
          {active && !active.children.length && <li>No subcategories available.</li>}
        </ul>
      </Modal>
    </section>
  );
}
