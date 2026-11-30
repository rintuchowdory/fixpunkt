import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { contactRequests, supportMessages, supportTickets } from "../drizzle/schema";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";

const contactInput = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1).max(10000),
});
const positiveId = z.number().int().positive();
const ticketStatus = z.enum(["open", "in_progress", "waiting_customer", "resolved", "closed"]);
const requestStatus = z.enum(["new", "pending", "in_progress", "approved", "rejected", "closed"]);

async function database() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db;
}

async function ownedTicket(ticketId: number, userId: number) {
  const db = await database();
  const [ticket] = await db.select().from(supportTickets)
    .where(and(eq(supportTickets.id, ticketId), eq(supportTickets.userId, userId))).limit(1);
  return ticket;
}

export const customerSupportRouter = router({
  submitInquiry: publicProcedure.input(contactInput).mutation(async ({ input }) => {
    const db = await database();
    const result = await db.insert(contactRequests).values({
      kind: "inquiry", name: input.name, email: input.email, phone: input.phone ?? null,
      subject: input.subject ?? null, message: input.message, status: "new",
    });
    return { id: Number(result[0].insertId), accepted: true };
  }),

  requestAppointment: publicProcedure.input(contactInput.extend({
    preferredDate: z.string().trim().min(1).max(40).optional(),
  })).mutation(async ({ input }) => {
    const db = await database();
    const result = await db.insert(contactRequests).values({
      kind: "appointment", name: input.name, email: input.email, phone: input.phone ?? null,
      subject: input.subject ?? null, message: input.message, preferredDate: input.preferredDate ?? null,
      status: "pending",
    });
    // A request is not a confirmed appointment until manually approved by an admin.
    return { id: Number(result[0].insertId), status: "pending" as const };
  }),

  myTickets: protectedProcedure.query(async ({ ctx }) => {
    const db = await database();
    return db.select().from(supportTickets).where(eq(supportTickets.userId, ctx.user.id))
      .orderBy(desc(supportTickets.updatedAt));
  }),

  getTicket: protectedProcedure.input(z.object({ ticketId: positiveId })).query(async ({ ctx, input }) => {
    const ticket = await ownedTicket(input.ticketId, ctx.user.id);
    if (!ticket) return null;
    const db = await database();
    const messages = await db.select().from(supportMessages)
      .where(eq(supportMessages.ticketId, ticket.id)).orderBy(supportMessages.createdAt);
    return { ...ticket, messages };
  }),

  createTicket: protectedProcedure.input(z.object({
    channel: z.enum(["ticket", "chat"]).default("ticket"),
    subject: z.string().trim().min(1).max(200),
    message: z.string().trim().min(1).max(10000),
  })).mutation(async ({ ctx, input }) => {
    const db = await database();
    const result = await db.insert(supportTickets).values({
      userId: ctx.user.id, channel: input.channel, subject: input.subject, status: "open",
    });
    const ticketId = Number(result[0].insertId);
    await db.insert(supportMessages).values({
      ticketId, authorUserId: ctx.user.id, authorType: "customer", body: input.message,
    });
    return { id: ticketId, status: "open" as const, channel: input.channel };
  }),

  sendMessage: protectedProcedure.input(z.object({ ticketId: positiveId, body: z.string().trim().min(1).max(10000) }))
    .mutation(async ({ ctx, input }) => {
      const ticket = await ownedTicket(input.ticketId, ctx.user.id);
      if (!ticket) return { success: false as const };
      const db = await database();
      await db.insert(supportMessages).values({
        ticketId: ticket.id, authorUserId: ctx.user.id, authorType: "customer", body: input.body,
      });
      await db.update(supportTickets).set({ updatedAt: new Date() }).where(eq(supportTickets.id, ticket.id));
      return { success: true as const };
    }),

  adminInquiries: adminProcedure.query(async () => {
    const db = await database();
    return db.select().from(contactRequests).where(eq(contactRequests.kind, "inquiry"))
      .orderBy(desc(contactRequests.createdAt));
  }),

  adminAppointments: adminProcedure.query(async () => {
    const db = await database();
    return db.select().from(contactRequests).where(eq(contactRequests.kind, "appointment"))
      .orderBy(desc(contactRequests.createdAt));
  }),

  adminTickets: adminProcedure.query(async () => {
    const db = await database();
    return db.select().from(supportTickets).orderBy(desc(supportTickets.updatedAt));
  }),

  adminGetTicket: adminProcedure.input(z.object({ ticketId: positiveId })).query(async ({ input }) => {
    const db = await database();
    const [ticket] = await db.select().from(supportTickets)
      .where(eq(supportTickets.id, input.ticketId)).limit(1);
    if (!ticket) return null;
    const messages = await db.select().from(supportMessages)
      .where(eq(supportMessages.ticketId, ticket.id)).orderBy(supportMessages.createdAt);
    return { ...ticket, messages };
  }),

  adminUpdateTicket: adminProcedure.input(z.object({ ticketId: positiveId, status: ticketStatus }))
    .mutation(async ({ input }) => {
      const db = await database();
      await db.update(supportTickets).set({ status: input.status, updatedAt: new Date() })
        .where(eq(supportTickets.id, input.ticketId));
      return { success: true as const };
    }),

  adminReply: adminProcedure.input(z.object({ ticketId: positiveId, body: z.string().trim().min(1).max(10000) }))
    .mutation(async ({ ctx, input }) => {
      const db = await database();
      const [ticket] = await db.select({ id: supportTickets.id }).from(supportTickets)
        .where(eq(supportTickets.id, input.ticketId)).limit(1);
      if (!ticket) return { success: false as const };
      await db.insert(supportMessages).values({
        ticketId: ticket.id, authorUserId: ctx.user.id, authorType: "admin", body: input.body,
      });
      await db.update(supportTickets).set({ updatedAt: new Date() }).where(eq(supportTickets.id, ticket.id));
      return { success: true as const };
    }),

  adminUpdateRequest: adminProcedure.input(z.object({ requestId: positiveId, status: requestStatus }))
    .mutation(async ({ input }) => {
      const db = await database();
      await db.update(contactRequests).set({ status: input.status, updatedAt: new Date() })
        .where(eq(contactRequests.id, input.requestId));
      return { success: true as const };
    }),
});
