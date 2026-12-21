import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/admin/admin.service";
import { listAuditLogs } from "@/features/admin/audit.service";

export const metadata: Metadata = { title: "Activity log" };

const LABELS: Record<string, string> = {
  "user.block": "🚫 Blocked user",
  "user.unblock": "✅ Unblocked user",
  "user.make_admin": "👑 Made admin",
  "user.remove_admin": "⬇️ Removed admin",
  "user.delete": "🗑️ Deleted user",
  "ad.status": "🔄 Changed ad status",
  "ad.delete": "🗑️ Deleted ad",
  "settings.update": "⚙️ Updated site settings",
};

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  await requireAdmin().catch(() => notFound());
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const { items, totalPages } = await listAuditLogs(page);

  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Activity log</h2>
      {items.length === 0 ? (
        <p className="text-gray-500">No admin actions yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-gray-500">
              <tr>
                <th className="py-2 pr-4">When</th>
                <th className="py-2 pr-4">Admin</th>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Target</th>
                <th className="py-2">Details</th>
              </tr>
            </thead>
            <tbody>
              {items.map((log) => (
                <tr key={log._id} className="border-b border-line align-top">
                  <td className="py-2 pr-4 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="py-2 pr-4">{log.admin?.name ?? "Deleted admin"}</td>
                  <td className="py-2 pr-4">{LABELS[log.action] ?? log.action}</td>
                  <td className="py-2 pr-4">{log.targetLabel ?? log.targetId ?? "—"}</td>
                  <td className="py-2 text-gray-500">
                    {log.details ? Object.entries(log.details).map(([k, v]) => `${k}: ${String(v)}`).join(", ") : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex items-center gap-4">
          {page > 1 && <Link href={`/admin/activity?page=${page - 1}`}>← Newer</Link>}
          <span className="text-gray-500">Page {page} of {totalPages}</span>
          {page < totalPages && <Link href={`/admin/activity?page=${page + 1}`}>Older →</Link>}
        </div>
      )}
    </>
  );
}