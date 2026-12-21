import "server-only";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import "@/features/auth/user.model"; // registers User for populate()
import "@/features/ads/ad.model"; // registers Ad for populate()
import { Notification } from "./notification.model";
import { NOTIFICATION_TYPES, type NotificationList, type NotificationType } from "./notifications.types";

const LIST_LIMIT = 20;

type NewNotification = {
  user: string;
  actor?: string;
  type: NotificationType;
  ad?: string;
  text?: string;
};

/**
 * Creates notifications. Skips people notifying themselves, and never throws:
 * a failed notification must not break the save or update that caused it.
 */
export async function notify(input: NewNotification | NewNotification[]) {
  const rows = (Array.isArray(input) ? input : [input])
    .filter((n) => n.user !== n.actor)
    .map((n) => ({ ...n, text: n.text?.slice(0, 120) }));
  if (!rows.length) return;
  try {
    await connectDB();
    await Notification.insertMany(rows);
  } catch (err) {
    console.error("Failed to create notification", err);
  }
}

export async function listNotifications(userId: string): Promise<NotificationList> {
  await connectDB();
  const [items, unread] = await Promise.all([
    Notification.find({ user: userId, type: { $in: NOTIFICATION_TYPES } })
      .sort({ createdAt: -1 })
      .limit(LIST_LIMIT)
      .populate({ path: "actor", select: "name avatar" })
      .populate({ path: "ad", select: "title images" })
      .lean(),
    Notification.countDocuments({ user: userId, type: { $in: NOTIFICATION_TYPES }, read: false }),
  ]);
  return { items: serialize(items), unread };
}

/** Marks one notification (or all of the user's) as read. */
export async function markRead(userId: string, id?: string) {
  await connectDB();
  const filter = id ? { _id: id, user: userId } : { user: userId, read: false };
  await Notification.updateMany(filter, { $set: { read: true } });
  return { ok: true };
}
