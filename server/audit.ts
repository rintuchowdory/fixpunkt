import { auditLog } from "../drizzle/schema";
import type { getDb } from "./db";
import { logger } from "./_core/logger";

type Db = NonNullable<Awaited<ReturnType<typeof getDb>>>;
/** A pool or an open transaction; both can insert. */
type AuditWriter = Pick<Db, "insert">;

export type AuditEntry = {
  actorUserId: number | null;
  action: string;
  entity: "contact_request" | "support_ticket" | "support_message";
  entityId: number;
  detail?: Record<string, unknown>;
};

/**
 * Writes an audit record. A failing audit write must not undo or block the
 * customer-facing action it describes, so the error is logged and swallowed.
 */
export async function recordAudit(db: AuditWriter, entry: AuditEntry): Promise<void> {
  try {
    await db.insert(auditLog).values({
      actorUserId: entry.actorUserId,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      detail: entry.detail ? JSON.stringify(entry.detail).slice(0, 8000) : null,
    });
  } catch (error) {
    logger.warn("audit_write_failed", {
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      cause: error instanceof Error ? error.message : "unknown",
    });
  }
}
