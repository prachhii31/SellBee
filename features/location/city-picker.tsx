"use client";

import { useState, useSyncExternalStore } from "react";
import { Select } from "antd";
import { EnvironmentOutlined } from "@ant-design/icons";
import { useFetch } from "@/hooks/use-fetch";

const key = "beezo-search-city";
const popular = ["All India", "Bangalore", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Kolkata"];
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(key, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(key, callback);
  };
}

export function useSearchCity() {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(key) || "All India", () => "All India");
}

export function CityPicker() {
  const city = useSearchCity();
  const [opened, setOpened] = useState(false);
  const [query, setQuery] = useState("");
  const { data, loading } = useFetch<string[]>(opened ? "/api/location/available" : null);
  const options = [...new Set([...popular, city, ...(data ?? [])])];
  const typed = query.trim().slice(0, 80);
  if (typed && !options.some(c => c.toLowerCase() === typed.toLowerCase())) options.push(typed);
  return (
    <Select aria-label="Search city" className="w-full" variant="borderless" value={city}
      loading={loading} prefix={<EnvironmentOutlined />} popupMatchSelectWidth={230}
      showSearch={{ onSearch: setQuery, optionFilterProp: "label" }}
      onOpenChange={open => { setOpened(true); if (!open) setQuery(""); }}
      options={options.map(value => ({ value, label: value }))}
      onChange={value => {
        localStorage.setItem(key, value);
        window.dispatchEvent(new Event(key));
      }}
    />
  );
}
