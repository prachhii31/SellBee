"use client";

import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import type { AdDTO, AdStatus } from "../ads.types";
import { getExpiryDate } from "../ads.utils";

/** The signed-in user's ads, plus mutations that keep the list in sync. */
export function useMyAds() {
  const { data, loading, error, setData } = useFetch<AdDTO[]>("/api/ads/mine");

  const update = (id: string, changes: Partial<AdDTO>) =>
    setData((ads) => ads.map((a) => (a._id === id ? { ...a, ...changes } : a)));

  const setStatus = async (id: string, status: AdStatus) => {
    await api.patch(`/api/ads/${id}`, { status });
    // Republishing a sold ad also restarts its 30 days on the server; mirror that here.
    update(id, status === "active" ? { status, expiresAt: getExpiryDate().toISOString() } : { status });
  };

  const renew = async (id: string) => {
    const { expiresAt } = await api.post<{ expiresAt: string }>(`/api/ads/${id}/renew`);
    update(id, { expiresAt });
  };

  /** After a successful boost payment, show the new featured end date. */
  const markBoosted = (id: string, featuredUntil: string | null) => update(id, { featuredUntil });

  const remove = async (id: string) => {
    await api.delete(`/api/ads/${id}`);
    setData((ads) => ads.filter((a) => a._id !== id));
  };

  return { ads: data ?? [], loading, error, setStatus, renew, markBoosted, remove };
}
