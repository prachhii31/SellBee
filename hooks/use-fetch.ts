"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

type Result<T> = { key: string; data?: T; error?: string };

/**
 * Loads JSON from one of our API routes.
 * Pass `null` as the url to skip fetching (e.g. until the user is known).
 *
 * @example
 * const { data: ads, loading, error, setData } = useFetch<AdDTO[]>("/api/ads/mine");
 */
export function useFetch<T>(url: string | null) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = `${url}#${version}`;

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    api.get<T>(url).then(
      (data) => !cancelled && setResult({ key, data }),
      (err: Error) => !cancelled && setResult({ key, error: err.message }),
    );
    return () => {
      cancelled = true;
    };
  }, [url, key]);

  // A result only counts if it belongs to the current url + refetch version.
  const current = result?.key === key ? result : null;

  /** Optimistically update the loaded data, e.g. after deleting an item. */
  const setData = useCallback((update: (prev: T) => T) => {
    setResult((r) => (r?.data === undefined ? r : { ...r, data: update(r.data) }));
  }, []);

  return {
    data: current?.data,
    error: current?.error,
    loading: !!url && !current,
    refetch: useCallback(() => setVersion((v) => v + 1), []),
    setData,
  };
}
