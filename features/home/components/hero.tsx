"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DownOutlined, SafetyCertificateFilled, SearchOutlined, TeamOutlined, ThunderboltFilled } from "@ant-design/icons";
import { DEFAULT_CATEGORIES } from "@/config/constants";

const CITIES = ["All India", "Bangalore", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Kolkata"];

const TRUST = [
  { icon: <SafetyCertificateFilled />, text: "Safe & secure deals" },
  { icon: <ThunderboltFilled />, text: "Post an ad in minutes" },
  { icon: <TeamOutlined />, text: "Trusted by thousands" },
];

/* To use a photo instead of the gradient, put it at public/hero-bg.jpg and set HERO_PHOTO to "/hero-bg.jpg". */
const HERO_PHOTO: string | null = null;
const onPhoto = !!HERO_PHOTO;

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("All India");

  const search = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category) params.set("category", category);
    if (city !== "All India") params.set("city", city);
    router.push(`/search${params.size ? `?${params}` : ""}`);
  };

  return (
    <section className="px-3 pt-3 pb-10 sm:px-6 sm:pt-6">
      {/* Big rounded banner */}
      <div
        className="relative mx-auto flex min-h-[420px] max-w-7xl flex-col items-center justify-center overflow-hidden rounded-md px-6 pb-20 text-center sm:min-h-[480px]"
        style={{
          backgroundImage: HERO_PHOTO
            ? `linear-gradient(rgba(0,0,0,.35), rgba(0,0,0,.45)), url(${HERO_PHOTO})`
            : "linear-gradient(180deg, #e8e4dc 0%, #dfd9cd 100%)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <p className={`relative mb-4 text-xs font-medium tracking-[0.25em] uppercase ${onPhoto ? "text-white/70" : "text-muted"}`}>
          India&apos;s friendly marketplace
        </p>
        <h1 className={`relative max-w-3xl text-5xl leading-[1.05] sm:text-7xl ${onPhoto ? "text-white" : "text-ink"}`}>
          Buy it. Sell it. <em className="italic">Love it.</em>
        </h1>
        <p className={`relative mt-5 max-w-md text-base ${onPhoto ? "text-white/75" : "text-ink/70"}`}>
          Find great deals near you, or turn what you don&apos;t use into cash.
        </p>
      </div>

      {/* Search bar overlapping the banner's bottom edge */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
        className="relative z-10 mx-auto -mt-12 flex max-w-5xl flex-col gap-2 rounded-md border border-line bg-surface p-3 shadow-[0_20px_50px_-24px_rgba(0,0,0,.3)] sm:flex-row sm:items-center sm:gap-0 sm:py-2 sm:pr-2 sm:pl-3"
      >
        <Field label="What are you looking for?" className="sm:flex-[1.6]">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mobiles, cars, sofas…"
            aria-label="Search ads"
            className="w-full bg-transparent text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted"
          />
        </Field>

        <Divider />

        <Field label="Category">
          <SelectBox value={category} onChange={setCategory} ariaLabel="Category">
            <option value="">All categories</option>
            {DEFAULT_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </SelectBox>
        </Field>

        <Divider />

        <Field label="Location">
          <SelectBox value={city} onChange={setCity} ariaLabel="Location">
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectBox>
        </Field>

        <button
          type="submit"
          aria-label="Search"
          className="flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-ink px-5 text-white transition hover:bg-brand-hover"
        >
          <SearchOutlined className="text-lg" />
          <span className="text-sm font-medium">Search</span>
        </button>
      </form>

      {/* Trust strip, like the "Trusted by" logo row */}
      <div className="mx-auto mt-8 max-w-5xl text-center">
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Why people choose SellBee</p>
        <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {TRUST.map((t) => (
            <li key={t.text} className="flex items-center gap-2 text-sm text-ink">
              <span className="text-muted">{t.icon}</span>
              {t.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`flex min-w-0 flex-1 flex-col rounded-md px-3 py-1.5 text-left hover:bg-page ${className}`}>
      <span className="text-[11px] text-muted">{label}</span>
      {children}
    </label>
  );
}

function SelectBox({
  value,
  onChange,
  ariaLabel,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  return (
    <span className="relative flex items-center">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="w-full cursor-pointer appearance-none bg-transparent pr-5 text-sm font-medium text-ink outline-none"
      >
        {children}
      </select>
      <DownOutlined className="pointer-events-none absolute right-0 text-[10px] text-muted" />
    </span>
  );
}

function Divider() {
  return <span className="hidden h-8 w-px shrink-0 bg-line sm:block" />;
}
