"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AutoComplete, Button, Checkbox, Drawer, Input, InputNumber, Select, Slider } from "antd";
import { useLocations } from "@/features/location/use-locations";
import { SORT_OPTIONS } from "@/config/constants";
import { bikeCatalogue } from "@/config/bike-brands";
import { categoryFields, fields, rangeKey, unit } from "@/config/category-fields";
import type { CategoryDTO } from "@/features/categories/categories.types";
import type { SearchStats } from "../ads.service";

type Props = { categories: CategoryDTO[]; stats: SearchStats };
type Options = SearchStats["counts"][string];

function href(params: URLSearchParams) {
  params.delete("page");
  return "/search?" + params;
}

function Choices({ label, options, selected, change }: {
  label: string; options: Options; selected: string[]; change: (value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const items = [...new Set([...selected, ...options.map(o => o.value)])]
    .filter(value => value.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <details open className="border-b border-black/10 py-4">
      <summary className="cursor-pointer font-semibold">{label}</summary>
      <Input className="my-2" allowClear placeholder={"Search " + label.toLowerCase()}
        aria-label={"Search " + label} value={query} onChange={event => setQuery(event.target.value)} />
      <div className="flex max-h-44 flex-col gap-2 overflow-y-auto">
        {items.map(value => (
          <Checkbox key={value} checked={selected.includes(value)} onChange={() => change(value)}>
            <span className="[overflow-wrap:anywhere]">{value}</span>
            <span className="ml-1 text-xs text-muted">({options.find(o => o.value === value)?.count ?? 0})</span>
          </Checkbox>
        ))}
        {!items.length && <span className="text-xs text-muted">No matching options</span>}
      </div>
    </details>
  );
}

function FilterPanel({ categories, stats, close }: Props & { close: () => void }) {
  const router = useRouter();
  const search = useSearchParams();
  const [draft, setDraft] = useState(() => new URLSearchParams(search));
  const [error, setError] = useState("");
  const state = draft.get("state") || undefined;
  const { states, cities } = useLocations(state);
  const slug = draft.get("category") ?? "";
  const keys = categoryFields(slug);
  const catalogue = bikeCatalogue(slug);
  const brands = draft.has("brand") ? draft.getAll("brand") : Object.keys(catalogue);
  const parent = categories.find(c => c.slug === slug || c.children.some(child => child.slug === slug));
  const counts = new Map(stats.counts.category.map(item => [item.value, item.count]));
  const update = (values: Record<string, string | number | null | undefined>) => {
    const next = new URLSearchParams(draft);
    for (const [name, value] of Object.entries(values)) {
      if (value == null || value === "") next.delete(name);
      else next.set(name, String(value));
    }
    setError("");
    setDraft(next);
  };
  function navigate(params: URLSearchParams) {
    close();
    router.push(href(new URLSearchParams(params)), { scroll: false });
  }
  function chooseCategory(category?: string) {
    const next = new URLSearchParams();
    for (const k of ["q","state","city","sort","condition","minPrice","maxPrice"]) {
      if (draft.has(k)) next.set(k, draft.get(k)!);
    }
    if (category) next.set("category", category);
    navigate(next);
  }
  const ranges: [string, string][] = [];
  function range(name: string, label: string, min: string, max: string) {
    ranges.push([min, max]);
    const bounds = stats.ranges[name];
    const low = draft.has(min) ? Number(draft.get(min)) : undefined;
    const high = draft.has(max) ? Number(draft.get(max)) : undefined;
    return (
      <details open key={name} className="border-b border-black/10 py-4">
        <summary className="cursor-pointer font-semibold">{label}</summary>
        {bounds && bounds.high > bounds.low && (
          <Slider range min={bounds.low} max={bounds.high}
            step={Number.isInteger(bounds.high) && Number.isInteger(bounds.low) ? 1 : 0.1}
            value={[low ?? bounds.low, high ?? bounds.high]}
            onChange={([a,b]) => update({ [min]: a, [max]: b })} />
        )}
        <div className="mt-2 grid grid-cols-2 gap-2">
          <InputNumber min={0} className="w-full!" placeholder="Min" aria-label={"Minimum " + label}
            value={low ?? null} onChange={v => update({ [min]: v })} />
          <InputNumber min={0} className="w-full!" placeholder="Max" aria-label={"Maximum " + label}
            value={high ?? null} onChange={v => update({ [max]: v })} />
        </div>
      </details>
    );
  }
  function apply() {
    if (ranges.some(([a,b]) => draft.has(a) && draft.has(b) && Number(draft.get(a)) > Number(draft.get(b)))) {
      setError("Minimum cannot exceed maximum.");
      return;
    }
    navigate(draft);
  }
  return (
    <div className="text-sm">
      <details open className="border-b border-line pb-4">
        <summary className="mb-2 cursor-pointer font-semibold">Categories</summary>
        <Select className="w-full" allowClear showSearch={{ optionFilterProp: "label" }}
          placeholder="All categories" value={slug || undefined} onChange={chooseCategory}
          options={categories.map(c => ({
            label: c.name, options: [
              { value: c.slug, label: "All in " + c.name },
              ...c.children.map(sub => ({ value: sub.slug, label: sub.name })),
            ],
          }))} />
        {parent && <div className="mt-3 grid gap-1">
          {[parent, ...parent.children].map(item => (
            <button key={item.slug} type="button" onClick={() => chooseCategory(item.slug)}
              className={"flex cursor-pointer justify-between gap-1 rounded-xl px-2 py-1 text-left hover:bg-brand-light " +
                (slug === item.slug ? "bg-brand-light font-semibold" : "")}>
              {item === parent ? "All " + parent.name : item.name}
              <span className="text-muted">{item === parent
                ? [parent, ...parent.children].reduce((sum, c) => sum + (counts.get(c._id) ?? 0), 0)
                : counts.get(item._id) ?? 0}</span>
            </button>
          ))}
        </div>}
      </details>
      <details open className="border-b border-black/10 py-4">
        <summary className="mb-2 cursor-pointer font-semibold">Location</summary>
        <Select className="w-full" allowClear showSearch placeholder="All states" loading={states.loading}
          value={state} options={states.data?.map(value => ({ value }))}
          onChange={value => update({ state: value, city: null })} />
        <AutoComplete className="mt-2 w-full" allowClear placeholder="City" value={draft.get("city") ?? ""}
          onChange={value => update({ city: value })}
          showSearch={{ filterOption: (text, option) => String(option?.value).toLowerCase().includes(text.toLowerCase()) }}
          options={Array.from(new Set([...(stats.counts.city ?? []).map(o => o.value), ...(cities.data ?? [])])).map(value => {
            const count = stats.counts.city?.find(o => o.value === value)?.count;
            return { value, label: count ? value + " (" + count + ")" : value };
          })} />
      </details>
      {range("price", parent?.slug === "jobs" ? "Monthly salary (₹)" : "Budget (₹)", "minPrice", "maxPrice")}
      <Select className="mt-4 w-full" placeholder="Any condition" allowClear value={draft.get("condition") ?? undefined}
        options={[{ label: "New", value: "new" }, { label: "Used", value: "used" }]}
        onChange={value => update({ condition: value })} />
      {keys.map(key => {
        const label = fields[key].label;
        const suffix = unit(key);
        if (suffix !== undefined) return range(key, suffix ? label + " (" + suffix + ")" : label, rangeKey(key,"min"), rangeKey(key,"max"));
        const selected = draft.getAll(key);
        const field = fields[key];
        const defaults = key === "brand" ? Object.keys(catalogue)
          : key === "model" ? brands.flatMap(brand => Object.hasOwn(catalogue, brand) ? catalogue[brand] : [])
          : key === "fuel" && slug.startsWith("bikes") ? ["Petrol", "Electric", "Other"]
          : "choices" in field ? field.choices : [];
        const options = [...(stats.counts[key] ?? [])];
        for (const value of defaults) {
          if (!options.some(o => o.value === value)) options.push({ value, count: 0 });
        }
        if (!selected.length && !options.length) return null;
        return <Choices key={key} label={label} options={options} selected={selected} change={value => {
          const next = new URLSearchParams(draft);
          if (selected.includes(value)) next.delete(key, value);
          else next.append(key, value);
          if (key === "brand") next.delete("model");
          setDraft(next);
        }} />;
      })}
      <div className="sticky bottom-0 z-10 bg-white py-3">
        {error && <p role="alert" className="mb-2 text-red-600">{error}</p>}
        <div className="flex gap-2">
          <Button block onClick={() => {
            const next = new URLSearchParams();
            if (slug) next.set("category", slug);
            setDraft(next);
            navigate(next);
          }}>Clear all</Button>
          <Button block type="primary" onClick={apply}>Apply</Button>
        </div>
      </div>
    </div>
  );
}

export function AdFilters(props: Props) {
  const [open, setOpen] = useState(false);
  const key = useSearchParams().toString();
  return (
    <>
      <Button block className="lg:hidden!" onClick={() => setOpen(true)}>Filters</Button>
      <div className="market-panel hidden px-5 pt-5 lg:block">
        <h2 className="mb-4 text-xl tracking-tight text-brand-dark">Filters</h2>
        <FilterPanel key={key} {...props} close={() => {}} />
      </div>
      <Drawer title="Filters" open={open} onClose={() => setOpen(false)} destroyOnHidden>
        <FilterPanel key={key} {...props} close={() => setOpen(false)} />
      </Drawer>
    </>
  );
}

export function SearchControls() {
  const router = useRouter();
  const search = useSearchParams();
  const tags = Array.from(search.entries()).filter(([k]) => !["page","sort","category"].includes(k));
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {tags.map(([name,value], i) => (
        <button key={i} className="cursor-pointer rounded-full border border-blue-200 bg-white px-3 py-1 text-sm"
          onClick={() => {
            const params = new URLSearchParams(search);
            params.delete(name, value);
            if (name === "state") params.delete("city");
            if (name === "brand") params.delete("model");
            router.push(href(params), { scroll: false });
          }}>
          {name.replace(/([A-Z])/g, " $1").toLowerCase()} · {value} ×
        </button>
      ))}
      <Select aria-label="Sort results" className="ml-auto w-full min-w-0 min-[251px]:w-40" value={search.get("sort") || "newest"}
        options={SORT_OPTIONS.map(o => ({ ...o }))} onChange={value => {
          const params = new URLSearchParams(search);
          params.set("sort", value);
          router.push(href(params), { scroll: false });
        }} />
    </div>
  );
}
