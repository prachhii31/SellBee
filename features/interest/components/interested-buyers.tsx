"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Alert, Button, Card, Empty, Spin } from "antd";
import { useFetch } from "@/hooks/use-fetch";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/utils";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { InterestDTO } from "../interest.types";

const BuyerPinMap = dynamic(() => import("./buyer-pin-map").then((m) => m.BuyerPinMap), {
  ssr: false,
  loading: () => <div className="h-48 animate-pulse rounded-md bg-gray-100" />,
});

/** Seller dashboard: buyers who shared a meetup pin on my ads (last 24 hours). */
export function InterestedBuyers() {
  const { data, loading, error, setData } = useFetch<InterestDTO[]>("/api/interests");
  const dismiss = useAction((id: string) => api.delete<{ _id: string }>(`/api/interests/${id}`), {
    success: "Dismissed",
    onSuccess: ({ _id }) => setData((rows) => rows.filter((x) => x._id !== _id)),
  });

  if (error) return <Alert type="error" title={error} showIcon />;

  return (
    <Spin spinning={loading}>
      {!loading && !data?.length ? (
        <Empty description="No interested buyers right now. Shared locations disappear after 24 hours." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data?.map((i) => (
            <Card key={i._id}>
              <div className="mb-3 flex items-center gap-3">
                <UserAvatar size={40} name={i.buyer?.name ?? "?"} src={i.buyer?.avatar} />
                <div className="min-w-0">
                  <p className="font-semibold">{i.buyer?.name ?? "Deleted user"}</p>
                  <p className="truncate text-sm text-gray-500">
                    on {i.ad ? <Link href={`/ads/${i.ad._id}`}>{i.ad.title}</Link> : "a deleted ad"} ·{" "}
                    {timeAgo(i.createdAt)}
                  </p>
                </div>
              </div>
              {i.message && <p className="mb-3 whitespace-pre-line [overflow-wrap:anywhere]">{i.message}</p>}
              <BuyerPinMap lat={i.location.lat} lng={i.location.lng} />
              {i.area && <p className="mt-2 text-sm text-gray-500">{i.area}</p>}
              <p className="text-xs text-gray-400">Visible until {new Date(i.expiresAt).toLocaleString("en-IN")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  href={`https://www.google.com/maps/dir/?api=1&destination=${i.location.lat},${i.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Directions
                </Button>
                {i.buyer?.phone && <Button href={`tel:${i.buyer.phone}`}>Call buyer</Button>}
                <Button danger loading={dismiss.pending} onClick={() => dismiss.run(i._id)}>
                  Dismiss
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Spin>
  );
}
