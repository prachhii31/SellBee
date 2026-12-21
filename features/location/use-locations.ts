"use client";

import { useFetch } from "@/hooks/use-fetch";

export function useLocations(state?: string) {
  const states = useFetch<string[]>("/api/location/states");
  const cities = useFetch<string[]>(
    state ? `/api/location/cities?state=${encodeURIComponent(state)}` : null,
  );
  return { states, cities };
}
