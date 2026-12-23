"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Select } from "antd";
import { EnvironmentOutlined } from "@ant-design/icons";
import { useFetch } from "@/hooks/use-fetch";
import { useDismissOnPageScroll } from "@/hooks/use-dismiss-on-page-scroll";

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
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  const [query, setQuery] = useState("");
  const changeOpen = useCallback((visible: boolean) => {
    setOpen(visible);
    if (visible) setRequested(true);
    else setQuery("");
  }, []);
  useDismissOnPageScroll(open, changeOpen);
  const { data, loading } = useFetch<string[]>(requested ? "/api/location/available" : null);
  const options = [...new Set([...popular, city, ...(data ?? [])])];
  const typed = query.trim().slice(0, 80);
  if (typed && !options.some(c => c.toLowerCase() === typed.toLowerCase())) options.push(typed);
  return (
    <Select aria-label="Search city" className="w-full" variant="borderless" value={city}
      loading={loading} prefix={<EnvironmentOutlined />} popupMatchSelectWidth={230}
      styles={{ popup: { root: { minWidth: 0, maxWidth: "calc(100% - 16px)" } } }}
      showSearch={{ searchValue: query, onSearch: setQuery, optionFilterProp: "label" }}
      open={open}
      onOpenChange={changeOpen}
      options={options.map(value => ({ value, label: value }))}
      onChange={value => {
        localStorage.setItem(key, value);
        window.dispatchEvent(new Event(key));
      }}
    />
  );
}
