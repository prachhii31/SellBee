import { apiHandler } from "@/lib/api-handler";
import { listNotifications } from "@/features/notifications/notifications.service";

/** Latest notifications + unread count for the bell. */
export const GET = apiHandler({ auth: true }, ({ userId }) => listNotifications(userId));
