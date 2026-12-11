"use client";

import { Pagination } from "antd";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function AdPagination({ page, total, pageSize }: { page: number; total: number; pageSize: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (total <= pageSize) return null;

  return (
    <Pagination
      className="mt-8 flex justify-center"
      current={page}
      total={total}
      pageSize={pageSize}
      showSizeChanger={false}
      onChange={(p) => {
        const params = new URLSearchParams(searchParams);
        params.set("page", String(p));
        router.push(`${pathname}?${params}`);
      }}
    />
  );
}
