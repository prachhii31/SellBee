"use client";

import Link from "next/link";
import { ShareButton } from "@/components/ui/share-button";
import { Alert, Button, Empty, Popconfirm, Spin, Tag, Typography } from "antd";
import {
  CheckOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  MessageOutlined,
  RedoOutlined,
} from "@ant-design/icons";
import { LinkButton } from "@/components/ui/link-button";
import { useAction } from "@/hooks/use-action";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { AdStatus } from "../ads.types";
import { canRenew, isExpired } from "../ads.utils";
import { useMyAds } from "../hooks/use-my-ads";
import { AdExpiryBadge } from "./ad-expiry-badge";
import { BoostButton } from "@/features/payments/components/boost-button";

const isFeatured = (until?: string | null) => !!until && new Date(until) > new Date();

export function MyAdsList() {
  const { ads, loading, error, setStatus, renew, markBoosted, remove } = useMyAds();
  const changeStatus = useAction((id: string, status: AdStatus) => setStatus(id, status), {
    success: () => "Ad updated",
  });
  const deleteAd = useAction(remove, { success: "Ad deleted" });
  const renewAd = useAction(renew, { success: "Ad renewed for 30 more days" });

  if (error) return <Alert type="error" title={error} showIcon />;

  return (
    <Spin spinning={loading}>
      {!loading && ads.length === 0 ? (
        <Empty description="You haven't posted any ads yet">
          <LinkButton href="/post" type="primary">
            Post your first ad
          </LinkButton>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {ads.map((ad) => (
            <li key={ad._id} className="market-panel flex flex-col gap-5 p-5 md:flex-row md:items-center">
              <div className="flex min-w-0 flex-1 gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ad.images[0]} alt="" className="h-28 w-36 shrink-0 rounded-2xl object-cover max-md:h-48 max-md:w-full" />
                <div className="min-w-0">
                  <Link href={`/ads/${ad._id}`} className="font-semibold text-ink">
                    {ad.title} <Tag color={ad.status === "active" ? "green" : "default"}>{ad.status.toUpperCase()}</Tag>
                    {isFeatured(ad.featuredUntil) && <Tag color="gold">FEATURED</Tag>}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-x-4 text-gray-500">
                <Typography.Text strong>{formatPrice(ad.price)}</Typography.Text>
                <span>
                  <EyeOutlined /> {ad.views} views
                </span>
                <span>Posted {timeAgo(ad.createdAt)}</span>
                {isFeatured(ad.featuredUntil) && (
                  <span>Featured until {new Date(ad.featuredUntil!).toLocaleDateString("en-IN")}</span>
                )}
                {ad.status === "active" && (
                  <span className="flex items-center gap-2">
                    <AdExpiryBadge expiresAt={ad.expiresAt} />
                    {canRenew(ad.expiresAt) && (
                      <Button
                        size="small"
                        type="primary"
                        icon={<ClockCircleOutlined />}
                        loading={renewAd.pending}
                        onClick={() => renewAd.run(ad._id)}
                      >
                        Renew
                      </Button>
                    )}
                  </span>
                )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <LinkButton href={"/chat?listing=" + ad._id} icon={<MessageOutlined />}>Buyer chats</LinkButton>
                <LinkButton href={`/ads/${ad._id}/edit`} icon={<EditOutlined />}>
                  Edit
                </LinkButton>
                {ad.status === "active" && !isExpired(ad.expiresAt) && (
                  <BoostButton
                    adId={ad._id}
                    label={isFeatured(ad.featuredUntil) ? "Extend boost" : "Boost"}
                    onBoosted={(featuredUntil) => markBoosted(ad._id, featuredUntil)}
                  />
                )}
                <ShareButton path={`/ads/${ad._id}`} title={ad.title} text={formatPrice(ad.price)} />
                {ad.status === "active" ? (
                  <Button icon={<CheckOutlined />} onClick={() => changeStatus.run(ad._id, "sold")}>
                    Mark sold
                  </Button>
                ) : (
                  <Button icon={<RedoOutlined />} onClick={() => changeStatus.run(ad._id, "active")}>
                    Republish
                  </Button>
                )}
                <Popconfirm
                  title="Delete this ad?"
                  description="This can't be undone."
                  okButtonProps={{ danger: true }}
                  onConfirm={() => deleteAd.run(ad._id)}
                >
                  <Button danger icon={<DeleteOutlined />} aria-label="Delete ad" />
                </Popconfirm>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Spin>
  );
}
