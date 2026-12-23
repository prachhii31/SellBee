"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "antd";
import { useAction } from "@/hooks/use-action";
import { BOOST_PLANS, type BoostPlanId } from "@/config/constants";
import { formatPrice } from "@/lib/utils";
import { payForBoost } from "./boost-button";

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}

type Props = { userId: string; ads: { id: string; title: string }[]; cart: boolean };

export function PackageShop({ userId, ads, cart }: Props) {
  const key = "beezo-cart-" + userId;
  const snapshot = useSyncExternalStore(subscribe, () => localStorage.getItem(key) || "", () => "");
  const [selected, select] = useState(ads[0]?.id);
  const items = snapshot.split(",").filter(Boolean);
  function update(id: string, plan?: string) {
    const next = (localStorage.getItem(key) || "").split(",").filter(row => row && !row.startsWith(id + ":"));
    if (plan) next.push(id + ":" + plan);
    localStorage.setItem(key, next.join(","));
    window.dispatchEvent(new Event("storage"));
  }
  const checkout = useAction(async (id: string, plan: BoostPlanId) => {
    await payForBoost(id, plan);
    update(id);
  }, { success: "Payment received. Your ad is now featured!" });

  if (cart) return (
    <div className="space-y-4">
      {!items.length && <p>Your cart is empty.</p>}
      {items.map(row => {
        const [id, plan] = row.split(":") as [string, BoostPlanId];
        const ad = ads.find(a => a.id === id);
        const offer = Object.hasOwn(BOOST_PLANS, plan) && BOOST_PLANS[plan];
        return (
          <div key={row} className="rounded-xl border border-line p-5">
            <strong>{ad?.title || "Listing no longer active"}</strong>
            {offer && <p className="mb-3">{offer.label} · {formatPrice(offer.amount / 100)}</p>}
            <Button type="primary" disabled={!ad || !offer || checkout.pending} onClick={() => checkout.run(id, plan)}>Pay now</Button>
            <Button type="text" disabled={checkout.pending} onClick={() => update(id)}>Remove</Button>
          </div>
        );
      })}
      <Link className="block text-brand-dark underline" href="/account?tab=packages">Browse packages</Link>
    </div>
  );
  return (
    <>
      <p>Feature one active listing at a time. Each listing has its own checkout.</p>
      {ads.length ? (
        <label className="my-5 block">Listing
          <select className="mt-2 block w-full rounded-2xl border border-line p-3" value={selected} onChange={e => select(e.target.value)}>
            {ads.map(ad => <option key={ad.id} value={ad.id}>{ad.title}</option>)}
          </select>
        </label>
      ) : <Link className="my-5 block text-brand-dark underline" href="/post">Post an ad to use a package</Link>}
      <div className="grid gap-3 sm:grid-cols-3">
        {Object.entries(BOOST_PLANS).map(([id, plan]) => {
          const added = items.includes(selected + ":" + id);
          return (
            <div key={id} className="rounded-3xl border border-blue-100 bg-linear-to-b from-blue-50 to-white p-5 shadow-sm">
              {plan.label}
              <p className="my-3 text-2xl font-bold">{formatPrice(plan.amount / 100)}</p>
              <Button type="primary" disabled={!selected || added} onClick={() => update(selected, id)}>
                {added ? "In cart" : items.some(row => row.startsWith(selected + ":")) ? "Replace plan" : "Add to cart"}
              </Button>
            </div>
          );
        })}
      </div>
      <Link href="/account?tab=cart" className="mt-6 block font-semibold text-brand-dark">View cart ({items.length}) →</Link>
    </>
  );
}
