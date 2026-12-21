"use client";

import Image from "next/image";
import { useState } from "react";
import { CategoryIcon } from "./category-icon";

const icons = new Map([
  ["cars", "cars"],
  ["bikes", "bikes"],
  ["mobiles", "mobiles"],
  ["properties", "properties"],
  ["jobs", "jobs"],
  ["electronics", "electronics"],
  ["commercial-vehicles", "spares"],
  ["furniture", "furnitures"],
  ["fashion", "fashion"],
  ["hobbies", "hobbies"],
  ["pets", "pets"],
  ["services", "services"],
]);

export function CategoryThumb({
  slug,
  icon,
  className = "h-6 w-6",
  iconClassName = "text-2xl text-brand-dark!",
}: { slug: string; icon: string; className?: string; iconClassName?: string }) {
  const [failed, setFailed] = useState<string>();
  const filename = icons.get(slug);
  if (!filename || failed === slug) return <CategoryIcon name={icon} className={iconClassName} />;
  return (
    <Image
      src={`/categories/${filename}.png`}
      width={128}
      height={128}
      alt=""
      className={`${className} object-contain`}
      onError={() => setFailed(slug)}
    />
  );
}
