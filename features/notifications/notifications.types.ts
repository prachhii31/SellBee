export const NOTIFICATION_TYPES = ["wishlist", "sold", "interest"] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** Notification as sent to the browser. `actor`/`ad` are null if that user/ad was deleted. */
export type NotificationDTO = {
  _id: string;
  type: NotificationType;
  text?: string;
  read: boolean;
  createdAt: string;
  actor: { _id: string; name: string; avatar?: string } | null;
  ad: { _id: string; title: string; images: string[] } | null;
};

export type NotificationList = { items: NotificationDTO[]; unread: number };
