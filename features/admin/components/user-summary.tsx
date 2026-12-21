import Link from "next/link";
import { Tag } from "antd";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { AdminUser } from "../admin.service";

/** Header card on the admin buyer/seller detail pages. */
export function UserSummary({ user, backHref, backLabel }: { user: AdminUser; backHref: string; backLabel: string }) {
  return (
    <div className="mb-6">
      <Link href={backHref} className="text-sm">
        ← {backLabel}
      </Link>
      <div className="mt-3 flex items-center gap-4">
        <UserAvatar size={64} name={user.name} src={user.avatar} />
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            {user.name}
            {user.role === "admin" && <Tag color="purple">Admin</Tag>}
            {user.isBlocked ? <Tag color="red">Blocked</Tag> : <Tag color="green">Active</Tag>}
          </h2>
          <p className="text-gray-500">
            {user.email}
            {user.phone && ` · ${user.phone}`} · Joined {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
