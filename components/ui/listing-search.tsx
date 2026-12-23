"use client";

import { AutoComplete } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import type { AdDTO, Paginated } from "@/features/ads/ads.types";

type Props = {
  value: string;
  onChange: (value: string) => void;
  city: string;
  category?: string;
  placeholder: string;
};

export function ListingSearch({ value, onChange, city, category, placeholder }: Props) {
  const router = useRouter();
  const [result, setResult] = useState<{ key: string; items: AdDTO[] }>();
  const q = value.trim();
  const params = new URLSearchParams({ q });
  if (city !== "All India") params.set("city", city);
  if (category) params.set("category", category);
  const key = params.toString();

  useEffect(() => {
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/ads?" + key, { signal: controller.signal });
        if (!response.ok) return;
        const { data }: { data: Paginated<AdDTO> } = await response.json();
        if (!controller.signal.aborted) setResult({ key, items: data.items.slice(0, 5) });
      } catch {
        // A cancelled or unavailable preview shouldn't interrupt normal search.
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, q]);

  const matches = result?.key === key ? result.items : [];
  return (
    <AutoComplete
      className="w-full min-w-0 flex-1"
      variant="borderless"
      aria-label="Search ads"
      allowClear
      value={value}
      placeholder={placeholder}
      onChange={text => {
        if (!matches.some(ad => ad._id === text)) onChange(text);
      }}
      onSelect={id => {
        onChange("");
        router.push("/ads/" + id);
      }}
      options={matches.map(ad => ({
        value: ad._id,
        label: (
          <div className="flex items-center justify-between gap-2 py-1">
            <div className="min-w-0">
              <p className="truncate font-medium">{ad.title}</p>
              <p className="truncate text-xs text-muted">{ad.location.city}</p>
            </div>
            <strong className="shrink-0 text-sm text-brand-dark">{formatPrice(ad.price)}</strong>
          </div>
        ),
      }))}
    />
  );
}
