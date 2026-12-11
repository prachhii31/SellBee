"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button, Card, Form, Input, InputNumber, Radio, Select } from "antd";
import { SORT_OPTIONS } from "@/config/constants";
import type { CategoryDTO } from "@/features/categories/categories.types";

type FilterValues = {
  category?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  sort?: string;
};

/** Sidebar filters. The URL is the source of truth, so results are shareable and SSR-friendly. */
export function AdFilters({ categories }: { categories: CategoryDTO[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [form] = Form.useForm<FilterValues>();

  useEffect(() => {
    form.setFieldsValue({
      category: searchParams.get("category") ?? undefined,
      city: searchParams.get("city") ?? undefined,
      minPrice: searchParams.has("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.has("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      condition: searchParams.get("condition") ?? "",
      sort: searchParams.get("sort") ?? "newest",
    });
  }, [searchParams, form]);

  const apply = (values: FilterValues) => {
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    if (q) params.set("q", q);
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
    }
    router.push(`${pathname}?${params}`);
  };

  return (
    <Card title="Filters" size="small">
      <Form form={form} layout="vertical" onFinish={apply}>
        <Form.Item name="category" label="Category">
          <Select
            allowClear
            placeholder="All categories"
            options={categories.map((c) => ({ value: c.slug, label: c.name }))}
          />
        </Form.Item>
        <Form.Item name="city" label="City">
          <Input allowClear placeholder="e.g. Mumbai" />
        </Form.Item>
        <Form.Item label="Price (₹)" style={{ marginBottom: 0 }}>
          <div className="flex gap-2">
            <Form.Item name="minPrice">
              <InputNumber min={0} placeholder="Min" className="w-full!" />
            </Form.Item>
            <Form.Item name="maxPrice">
              <InputNumber min={0} placeholder="Max" className="w-full!" />
            </Form.Item>
          </div>
        </Form.Item>
        <Form.Item name="condition" label="Condition">
          <Radio.Group
            optionType="button"
            options={[
              { value: "", label: "Any" },
              { value: "new", label: "New" },
              { value: "used", label: "Used" },
            ]}
          />
        </Form.Item>
        <Form.Item name="sort" label="Sort by">
          <Select options={SORT_OPTIONS.map((o) => ({ ...o }))} />
        </Form.Item>
        <div className="flex gap-2">
          <Button type="primary" htmlType="submit" block>
            Apply
          </Button>
          <Button
            block
            onClick={() => {
              const q = searchParams.get("q");
              router.push(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname);
            }}
          >
            Reset
          </Button>
        </div>
      </Form>
    </Card>
  );
}
