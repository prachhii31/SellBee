"use client";

import { useDismissOnPageScroll } from "@/hooks/use-dismiss-on-page-scroll";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Button, Empty, Popover, Spin } from "antd";
import { BellOutlined, CheckCircleOutlined, EnvironmentOutlined, HeartOutlined } from "@ant-design/icons";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/utils";
import type { NotificationDTO, NotificationList } from "../notifications.types";

const POLL_MS = 30_000; // check for new notifications every 30 seconds

const ICONS = {
  wishlist: <HeartOutlined className="text-red-500" />,
  sold: <CheckCircleOutlined className="text-green-600" />,
  interest: <EnvironmentOutlined className="text-blue-600" />,
};

function message(n: NotificationDTO) {
  const who = <strong>{n.actor?.name ?? "Someone"}</strong>;
  const ad = <strong>{n.ad?.title ?? "a deleted ad"}</strong>;
  switch (n.type) {
    case "wishlist":
      return <>{who} saved your ad {ad}</>;
    case "sold":
      return <>{ad} from your wishlist was marked sold</>;
    case "interest":
      return <>{who} is interested in {ad} and shared a meetup location</>;
  }
}

export function NotificationBell() {
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<NotificationList | null>(null);
  const [open, setOpen] = useState(false);
  useDismissOnPageScroll(open, setOpen);

  const load = useCallback(() => {
    api.get<NotificationList>("/api/notifications").then(setData).catch(() => {});
  }, []);

  // Load when signed in, then poll while the tab is visible.
  useEffect(() => {
    if (!user) return;
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [user, load]);

  // Signed out: the bell just leads to the login page.
  if (!user) {
    return (
      <Link href="/login" aria-label="Notifications" className="hidden text-xl text-ink hover:text-brand-dark sm:block">
        <BellOutlined />
      </Link>
    );
  }

  const unread = data?.unread ?? 0;

  const markAllRead = () => {
    if (!unread) return;
    setData((d) => d && { unread: 0, items: d.items.map((n) => ({ ...n, read: true })) });
    api.post("/api/notifications/read").catch(load);
  };

  const openNotification = (n: NotificationDTO) => {
    setOpen(false);
    if (!n.read) {
      setData((d) => d && {
        unread: Math.max(0, d.unread - 1),
        items: d.items.map((x) => (x._id === n._id ? { ...x, read: true } : x)),
      });
      api.post("/api/notifications/read", { id: n._id }).catch(() => {});
    }
    if (n.type === "interest") router.push("/dashboard/seller/interested");
    else if (n.ad) router.push(`/ads/${n.ad._id}`);
  };

  const content = (
    <div className="w-80 max-w-[calc(100vw-2rem)]">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-semibold">Notifications</span>
        <Button type="link" size="small" disabled={!unread} onClick={markAllRead}>
          Mark all read
        </Button>
      </div>

      {!data ? (
        <div className="py-6 text-center"><Spin /></div>
      ) : data.items.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No notifications yet" />
      ) : (
        <ul className="-mx-3 max-h-[min(24rem,60dvh)] overflow-y-auto overscroll-contain">
          {data.items.map((n) => (
            <li key={n._id}>
              <button
                type="button"
                onClick={() => openNotification(n)}
                className={`flex w-full cursor-pointer gap-3 px-3 py-2 text-left hover:bg-page ${n.read ? "" : "bg-brand-light/50"}`}
              >
                <div className="relative">
                  {n.actor ? (
                    <UserAvatar name={n.actor.name} src={n.actor.avatar} />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">{ICONS[n.type]}</span>
                  )}
                  <span className="absolute -right-1 -bottom-1 rounded-full bg-surface px-0.5 text-xs">{ICONS[n.type]}</span>
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="leading-snug">{message(n)}</p>
                  {n.text && <p className="truncate text-gray-500">&ldquo;{n.text}&rdquo;</p>}
                  <p className="text-xs text-gray-400">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <Popover
      destroyOnHidden
      content={content}
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) load(); // refresh when opened
      }}
    >
      <button type="button" aria-expanded={open} aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className="hidden cursor-pointer sm:block">
        <Badge count={unread} size="small" overflowCount={9}>
          <BellOutlined className="text-xl" />
        </Badge>
      </button>
    </Popover>
  );
}
