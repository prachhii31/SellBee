import "server-only";
import { connectDB } from "@/lib/db";
import { paginate } from "@/lib/paginate";
import "@/features/auth/user.model"; // registers User for populate()
import { AuditLog, type AuditLogDoc } from "./audit-log.model";
import type { AuditLogDTO, AuditTarget } from "./audit.types";

/** Records an admin action. Never throws: a failed log must not break the action itself. */
export async function logAdminAction(
  adminId: string,
  action: string,
  target: { type: AuditTarget; id?: string; label?: string },
  details?: Record<string, unknown>,
) {
  try {
    await connectDB();
    await AuditLog.create({
      admin: adminId,
      action,
      targetType: target.type,
      targetId: target.id,
      targetLabel: target.label,
      details,
    });
  } catch (err) {
    console.error("Audit log failed", err);
  }
}

export async function listAuditLogs(page = 1) {
  await connectDB();
  return paginate<AuditLogDoc, AuditLogDTO>(AuditLog, {
    page,
    pageSize: 50,
    populate: [{ path: "admin", select: "name" }],
  });
}