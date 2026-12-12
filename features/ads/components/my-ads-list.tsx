"use client";

import Link from "next/link";
import { Alert, Button, Empty, List, Listy, Popconfirm, Tag, Typography } from "antd";
import { CheckOutlined, CommentOutlined, DeleteOutlined, EditOutlined, EyeOutlined, RedoOutlined } from "@ant-design/icons";
import { LinkButton } from "@/components/ui/link-button";
import { useAction } from "@/hooks/use-action";
import { formatPrice, timeAgo } from "@/lib/utils";
import type { AdStatus } from "../ads.types";
import { useMyAds } from "../hooks/use-my-ads";

export function MyAdsList() {
  const { ads, loading, error, setStatus, remove } = useMyAds();
  const changeStatus = useAction((id: string, status: AdStatus) => setStatus(id, status), {
    success: () => "Ad updated",
  });
  const deleteAd = useAction(remove, { success: "Ad deleted" });

  if (error) return <Alert type="error" title={error} showIcon />;

  return (
    <List
      loading={loading}
      dataSource={ads}
      locale={{
        emptyText: ( 
          <Empty description="You haven't posted any ads yet">
            <LinkButton href="/post" type="primary">
              Post your first ad
            </LinkButton>
          </Empty>
        ),
      }}
      renderItem={(ad) => (
        <List.Item
          className="mb-3 rounded-lg bg-white px-4!"
          actions={[
            <LinkButton key="edit" href={`/ads/${ad._id}/edit`} icon={<EditOutlined />}>
              Edit
            </LinkButton>,
            ad.status === "active" ? (
              <Button key="sold" icon={<CheckOutlined />} onClick={() => changeStatus.run(ad._id, "sold")}>
                Mark sold
              </Button>
            ) : (
              <Button key="relist" icon={<RedoOutlined />} onClick={() => changeStatus.run(ad._id, "active")}>
                Republish
              </Button>
            ),
            <Popconfirm
              key="delete"
              title="Delete this ad?"
              description="This can't be undone."
              okButtonProps={{ danger: true }}
              onConfirm={() => deleteAd.run(ad._id)}
            >
              <Button danger icon={<DeleteOutlined />} aria-label="Delete ad" />
            </Popconfirm>,
          ]}
        >
          <List.Item.Meta
            avatar={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ad.images[0]} alt="" className="h-20 w-28 rounded object-cover" />
            }
            title={
              <Link href={`/ads/${ad._id}`}>
                {ad.title} <Tag color={ad.status === "active" ? "green" : "default"}>{ad.status.toUpperCase()}</Tag>
              </Link>
            }
            description={
              <div className="flex flex-wrap gap-x-4">
                <Typography.Text strong>{formatPrice(ad.price)}</Typography.Text>
                <span>
                  <EyeOutlined /> {ad.views} views
                </span>
                <Link href={`/ads/${ad._id}`} className="text-inherit!">
                  <CommentOutlined /> {ad.commentsCount ?? 0} comments
                </Link>
                <span>Posted {timeAgo(ad.createdAt)}</span>
              </div>
            }
          />
        </List.Item>
      )}
    />
  );
}
