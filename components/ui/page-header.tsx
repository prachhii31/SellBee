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
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <Tag className={Tag === "h1" ? "text-2xl font-bold" : "text-xl font-bold"}>{title}</Tag>
      {extra}
    </div>
  );
}
