import type { AUDIT_TARGETS } from "./audit-log.model";

export type AuditTarget = (typeof AUDIT_TARGETS)[number];

export type AuditLogDTO = {
  _id: string;
  action: string;
  targetType: AuditTarget;
  targetId?: string;
  targetLabel?: string;
  details?: Record<string, unknown>;
  createdAt: string;
  admin: { _id: string; name: string } | null;
};