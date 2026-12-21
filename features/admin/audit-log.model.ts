import { Schema, model, models, Types, type InferSchemaType, type Model } from "mongoose";

export const AUDIT_TARGETS = ["user", "ad", "category", "report", "settings", "payment"] as const;

const auditLogSchema = new Schema(
  {
    admin: { type: Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true }, // e.g. "user.block", "ad.delete"
    targetType: { type: String, enum: AUDIT_TARGETS, required: true },
    targetId: { type: String },
    // Name/title at the time, so the log still reads well after the target is deleted.
    targetLabel: { type: String },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

auditLogSchema.index({ createdAt: -1 });

export type AuditLogDoc = InferSchemaType<typeof auditLogSchema>;

export const AuditLog: Model<AuditLogDoc> = models.AuditLog ?? model<AuditLogDoc>("AuditLog", auditLogSchema);