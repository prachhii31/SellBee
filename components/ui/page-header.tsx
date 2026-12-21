import type { ReactNode } from "react";

/** Page or section title with an optional action on the right. */
export function PageHeader({
  title,
  extra,
  as: Tag = "h1",
}: {
  title: ReactNode;
  extra?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
      <Tag className={Tag === "h1" ? "text-3xl" : "text-2xl"}>{title}</Tag>
      {extra}
    </div>
  );
}
