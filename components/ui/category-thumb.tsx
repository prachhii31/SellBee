"use client";

import Image from "next/image";
import { useState } from "react";
import { CategoryIcon } from "./category-icon";

import { DEFAULT_CATEGORIES } from "@/config/constants";

export function CategoryThumb({
  slug,
  icon,
  className = "h-6 w-6",
  size = 128,
  iconClassName = "text-2xl text-brand-dark!",
}: { slug: string; icon: string; size?: number; className?: string; iconClassName?: string }) {
  const [failed, setFailed] = useState<string>();
  const known = DEFAULT_CATEGORIES.some(category => category.slug === slug);
  if (!known || failed === slug) return <CategoryIcon name={icon} className={iconClassName} />;
  return (
    <Image
      src={`/categories/home-${slug}.jpg`}
      width={size}
      height={size}
      alt=""
      className={`${className} rounded-xl object-cover`}
      onError={() => setFailed(slug)}
    />
  );
}
