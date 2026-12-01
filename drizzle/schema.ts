import { index, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const contactRequests = mysqlTable(
  "contact_requests",
  {
    id: int("id").autoincrement().primaryKey(),
    kind: mysqlEnum("kind", ["inquiry", "appointment"]).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    subject: varchar("subject", { length: 200 }),
    message: text("message").notNull(),
    preferredDate: varchar("preferredDate", { length: 40 }),
    status: mysqlEnum("status", ["new", "pending", "in_progress", "approved", "rejected", "closed"]).notNull().default("new"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    // The admin lists filter by kind and sort by createdAt; the status index serves
    // the "how many are still open" style queries.
    index("contact_requests_kind_created_idx").on(table.kind, table.createdAt),
    index("contact_requests_status_idx").on(table.status),
  ],
);

export const supportTickets = mysqlTable(
  "support_tickets",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
    channel: mysqlEnum("channel", ["ticket", "chat"]).notNull().default("ticket"),
    subject: varchar("subject", { length: 200 }).notNull(),
    status: mysqlEnum("status", ["open", "in_progress", "waiting_customer", "resolved", "closed"]).notNull().default("open"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    // Customer portal: "my tickets, newest activity first".
    index("support_tickets_user_updated_idx").on(table.userId, table.updatedAt),
    // Admin overview: newest activity across all customers.
    index("support_tickets_status_updated_idx").on(table.status, table.updatedAt),
  ],
);

export const supportMessages = mysqlTable(
  "support_messages",
  {
    id: int("id").autoincrement().primaryKey(),
    ticketId: int("ticketId").notNull().references(() => supportTickets.id, { onDelete: "cascade" }),
    authorUserId: int("authorUserId").notNull().references(() => users.id, { onDelete: "cascade" }),
    authorType: mysqlEnum("authorType", ["customer", "admin"]).notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("support_messages_ticket_created_idx").on(table.ticketId, table.createdAt)],
);

/**
 * Append-only record of administrative actions. Support answers are business
 * records, so it has to stay visible who changed a status or replied and when.
 */
export const auditLog = mysqlTable(
  "audit_log",
  {
    id: int("id").autoincrement().primaryKey(),
    actorUserId: int("actorUserId").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 64 }).notNull(),
    entity: varchar("entity", { length: 32 }).notNull(),
    entityId: int("entityId").notNull(),
    detail: text("detail"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("audit_log_created_idx").on(table.createdAt)],
);

export type ContactRequest = typeof contactRequests.$inferSelect;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type SupportMessage = typeof supportMessages.$inferSelect;
export type AuditLogEntry = typeof auditLog.$inferSelect;
