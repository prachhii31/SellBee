"use client";

import Link from "next/link";
import { useState } from "react";
import { RightOutlined } from "@ant-design/icons";
import { CategoryIcon } from "@/components/ui/category-icon";
import type { CategoryDTO } from "@/features/categories/categories.types";

export function PostCategoryPicker({ categories }: { categories: CategoryDTO[] }) {
  const [active, setActive] = useState<string>();
  return (
    <>
      <h1 className="mb-6 text-center font-sans text-3xl text-black font-bold uppercase">Post your ad</h1>
      <section className="overflow-hidden rounded-lg border border-line bg-white">
        <h2 className="border-b border-line px-5 py-6 font-sans text-xl text-black font-bold uppercase md:px-8">
          Choose a category
        </h2>
        {!categories.length && <p className="p-5">No categories available yet.</p>}
        <div className="md:grid md:grid-cols-2 md:auto-rows-[minmax(4rem,auto)]">
          {categories.map((category, index) => {
            const open = active === category._id;
            const id = "subcategories-" + category._id;
            return (
              <div key={category._id} className="contents">
                <button type="button" aria-expanded={open} aria-controls={open ? id : undefined}
                  onClick={() => setActive(open ? undefined : category._id)}
                  style={{ gridRow: index + 1 }}
                  className="col-start-1 flex min-h-14 w-full cursor-pointer items-center gap-4 border-b border-line px-4 py-2 text-left text-lg font-medium text-black! hover:bg-brand-light focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand aria-expanded:bg-brand-light aria-expanded:font-semibold md:border-r">
                  <CategoryIcon name={category.icon} className="shrink-0 text-2xl" />
                  {category.name}
                  <RightOutlined className={open ? "ml-auto rotate-90 md:rotate-0" : "ml-auto"} />
                </button>
                {open && (
                  <ul id={id} aria-label={category.name + " subcategories"}
                    style={{ gridRow: (index + 1) + " / span " + Math.max(1, category.children.length) }}
                    className="col-start-2 bg-blue-50/40 md:bg-white">
                    {category.children.map(child => (
                      <li key={child._id}>
                        <Link href={"/post?category=" + child._id} prefetch={false}
                          className="flex min-h-14 items-center border-b border-line py-2 pr-4 pl-12 text-lg font-medium text-black! hover:bg-brand-light focus-visible:bg-brand-light md:min-h-16 md:pl-6">
                          {child.name}
                        </Link>
                      </li>
                    ))}
                    {!category.children.length && <li className="p-4 text-black">No subcategories available.</li>}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
