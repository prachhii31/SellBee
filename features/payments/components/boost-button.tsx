"use client";

import { useState } from "react";
import { Button, Modal, Radio } from "antd";
import { RocketOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import { theme } from "@/config/theme";
import { APP_NAME, BOOST_PLANS, type BoostPlanId } from "@/config/constants";
import { formatPrice } from "@/lib/utils";

declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => { open(): void } }
}

function loadCheckout() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay. Check your connection."));
    document.body.appendChild(s);
  });
}

export async function payForBoost(adId: string, plan: BoostPlanId) {
  await loadCheckout();
  const order = await api.post<{ orderId: string; amount: number; currency: string; planLabel: string }>(
    "/api/payments/order", { adId, plan },
  );

  // Resolve when the payment is verified, reject if the user closes the popup.
  return new Promise<string | null>((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: APP_NAME,
      description: order.planLabel,
      theme: { color: theme.primary },
      handler: (res: Record<string, string>) =>
        api
          .post<{ featuredUntil: string | null }>("/api/payments/verify", res)
          .then((r) => resolve(r.featuredUntil), reject),
      modal: { ondismiss: () => reject(new Error("Payment cancelled")) },
    });
    rzp.open();
  });
}

type Props = { adId: string; label?: string; onBoosted?: (featuredUntil: string | null) => void };

export function BoostButton({ adId, label = "Boost", onBoosted }: Props) {
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState<BoostPlanId>("7d");
  const boost = useAction(payForBoost, {
    success: "Payment successful. Your ad is now featured!",
    onSuccess: (featuredUntil) => { setOpen(false); onBoosted?.(featuredUntil ?? null); },
  });

  return (
    <>
      <Button icon={<RocketOutlined />} onClick={() => setOpen(true)}>{label}</Button>
      <Modal
        title="Feature this ad"
        open={open}
        onCancel={() => setOpen(false)}
        okText="Pay now"
        confirmLoading={boost.pending}
        onOk={() => boost.run(adId, plan)}
      >
        <Radio.Group value={plan} onChange={(e) => setPlan(e.target.value)} className="flex! flex-col gap-2">
          {(Object.keys(BOOST_PLANS) as BoostPlanId[]).map((id) => (
            <Radio key={id} value={id}>
              {BOOST_PLANS[id].label} — {formatPrice(BOOST_PLANS[id].amount / 100)}
            </Radio>
          ))}
        </Radio.Group>
      </Modal>
    </>
  );
}