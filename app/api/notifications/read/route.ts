import { apiHandler } from "@/lib/api-handler";
import { markReadSchema } from "@/features/notifications/notifications.schema";
import { markRead } from "@/features/notifications/notifications.service";

/** Body `{ id }` marks one as read; an empty body marks all as read. */
export const POST = apiHandler({ auth: true, body: markReadSchema }, ({ userId, body }) => markRead(userId, body.id));
