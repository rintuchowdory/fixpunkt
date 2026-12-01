import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { auditLog, contactRequests, supportMessages, supportTickets } from "../drizzle/schema";
import {
  appointmentSchema,
  inquirySchema,
  paginationSchema,
  ticketCreateSchema,
  ticketMessageSchema,
} from "@shared/validation";
import {
  REQUEST_STATUSES,
  TICKET_STATUSES,
  canPostTicketMessage,
  canTransitionRequest,
  canTransitionTicket,
  ticketStatusAfterMessage,
} from "@shared/ticketWorkflow";
import { adminProcedure, protectedProcedure, publicProcedure, rateLimited, router } from "./_core/trpc";
import { createFormLimiter, createTicketLimiter } from "./_core/rateLimit";
import { logger } from "./_core/logger";
import { getDb } from "./db";
import { recordAudit } from "./audit";

const positiveId = z.number().int().positive();
const ticketStatusSchema = z.enum(TICKET_STATUSES);
const requestStatusSchema = z.enum(REQUEST_STATUSES);

// One budget per caller for the public forms, one for signed-in ticket activity.
const formLimiter = createFormLimiter();
const ticketLimiter = createTicketLimiter();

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

async function ticketMessages(ticketId: number) {
  const db = await database();
  return db.select().from(supportMessages)
    .where(eq(supportMessages.ticketId, ticketId)).orderBy(supportMessages.createdAt);
}

export const customerSupportRouter = router({
  submitInquiry: publicProcedure
    .use(rateLimited(formLimiter, "form.inquiry"))
    .input(inquirySchema)
    .mutation(async ({ input }) => {
      if (input.website) {
        // Honeypot hit: acknowledge without writing so the bot learns nothing.
        logger.info("honeypot_triggered", { form: "inquiry" });
        return { id: 0, accepted: true as const, status: "new" as const };
      }
      const db = await database();
      const result = await db.insert(contactRequests).values({
        kind: "inquiry",
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        subject: input.subject || null,
        message: input.message,
        status: "new",
      });
      return { id: Number(result[0].insertId), accepted: true as const, status: "new" as const };
    }),

  requestAppointment: publicProcedure
    .use(rateLimited(formLimiter, "form.appointment"))
    .input(appointmentSchema)
    .mutation(async ({ input }) => {
      if (input.website) {
        logger.info("honeypot_triggered", { form: "appointment" });
        return { id: 0, status: "pending" as const };
      }
      const db = await database();
      const result = await db.insert(contactRequests).values({
        kind: "appointment",
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        subject: input.subject || null,
        message: input.message,
        preferredDate: input.preferredDate,
        status: "pending",
      });
      // A request is not a confirmed appointment until manually approved by an admin.
      return { id: Number(result[0].insertId), status: "pending" as const };
    }),

  myTickets: protectedProcedure.query(async ({ ctx }) => {
    const db = await database();
    return db.select().from(supportTickets).where(eq(supportTickets.userId, ctx.user.id))
      .orderBy(desc(supportTickets.updatedAt)).limit(200);
  }),

  getTicket: protectedProcedure.input(z.object({ ticketId: positiveId })).query(async ({ ctx, input }) => {
    const ticket = await ownedTicket(input.ticketId, ctx.user.id);
    if (!ticket) return null;
    return {
      ...ticket,
      messages: await ticketMessages(ticket.id),
      canReply: canPostTicketMessage(ticket.status, "customer"),
    };
  }),

  createTicket: protectedProcedure
    .use(rateLimited(ticketLimiter, "ticket.create"))
    .input(ticketCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await database();
      let ticketId = 0;
      await db.transaction(async tx => {
        const result = await tx.insert(supportTickets).values({
          userId: ctx.user.id, channel: input.channel, subject: input.subject, status: "open",
        });
        ticketId = Number(result[0].insertId);
        await tx.insert(supportMessages).values({
          ticketId, authorUserId: ctx.user.id, authorType: "customer", body: input.message,
        });
      });
      return { id: ticketId, status: "open" as const, channel: input.channel };
    }),

  sendMessage: protectedProcedure
    .use(rateLimited(ticketLimiter, "ticket.message"))
    .input(ticketMessageSchema)
    .mutation(async ({ ctx, input }) => {
      const ticket = await ownedTicket(input.ticketId, ctx.user.id);
      if (!ticket) return { success: false as const, reason: "not_found" as const };
      if (!canPostTicketMessage(ticket.status, "customer")) {
        return { success: false as const, reason: "closed" as const };
      }
      const nextStatus = ticketStatusAfterMessage(ticket.status, "customer");
      const db = await database();
      await db.transaction(async tx => {
        await tx.insert(supportMessages).values({
          ticketId: ticket.id, authorUserId: ctx.user.id, authorType: "customer", body: input.body,
        });
        await tx.update(supportTickets)
          .set({ status: nextStatus, updatedAt: new Date() })
          .where(eq(supportTickets.id, ticket.id));
      });
      return { success: true as const, status: nextStatus };
    }),

  adminInquiries: adminProcedure.input(paginationSchema).query(async ({ input }) => {
    const db = await database();
    return db.select().from(contactRequests).where(eq(contactRequests.kind, "inquiry"))
      .orderBy(desc(contactRequests.createdAt))
      .limit(input.limit).offset(input.offset);
  }),

  adminAppointments: adminProcedure.input(paginationSchema).query(async ({ input }) => {
    const db = await database();
    return db.select().from(contactRequests).where(eq(contactRequests.kind, "appointment"))
      .orderBy(desc(contactRequests.createdAt))
      .limit(input.limit).offset(input.offset);
  }),

  adminTickets: adminProcedure.input(paginationSchema).query(async ({ input }) => {
    const db = await database();
    return db.select().from(supportTickets).orderBy(desc(supportTickets.updatedAt))
      .limit(input.limit).offset(input.offset);
  }),

  adminGetTicket: adminProcedure.input(z.object({ ticketId: positiveId })).query(async ({ input }) => {
    const db = await database();
    const [ticket] = await db.select().from(supportTickets)
      .where(eq(supportTickets.id, input.ticketId)).limit(1);
    if (!ticket) return null;
    return {
      ...ticket,
      messages: await ticketMessages(ticket.id),
      canReply: canPostTicketMessage(ticket.status, "admin"),
    };
  }),

  adminUpdateTicket: adminProcedure
    .input(z.object({ ticketId: positiveId, status: ticketStatusSchema }))
    .mutation(async ({ ctx, input }) => {
      const db = await database();
      const [ticket] = await db.select({ id: supportTickets.id, status: supportTickets.status })
        .from(supportTickets).where(eq(supportTickets.id, input.ticketId)).limit(1);
      if (!ticket) return { success: false as const, reason: "not_found" as const };
      if (!canTransitionTicket(ticket.status, input.status)) {
        return { success: false as const, reason: "invalid_transition" as const, from: ticket.status };
      }
      await db.update(supportTickets).set({ status: input.status, updatedAt: new Date() })
        .where(eq(supportTickets.id, ticket.id));
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        action: "ticket.status_changed",
        entity: "support_ticket",
        entityId: ticket.id,
        detail: { from: ticket.status, to: input.status },
      });
      return { success: true as const, status: input.status };
    }),

  adminReply: adminProcedure
    .use(rateLimited(ticketLimiter, "ticket.admin_reply"))
    .input(ticketMessageSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await database();
      const [ticket] = await db.select({ id: supportTickets.id, status: supportTickets.status })
        .from(supportTickets).where(eq(supportTickets.id, input.ticketId)).limit(1);
      if (!ticket) return { success: false as const, reason: "not_found" as const };
      if (!canPostTicketMessage(ticket.status, "admin")) {
        return { success: false as const, reason: "closed" as const };
      }
      const nextStatus = ticketStatusAfterMessage(ticket.status, "admin");
      await db.transaction(async tx => {
        await tx.insert(supportMessages).values({
          ticketId: ticket.id, authorUserId: ctx.user.id, authorType: "admin", body: input.body,
        });
        await tx.update(supportTickets)
          .set({ status: nextStatus, updatedAt: new Date() })
          .where(eq(supportTickets.id, ticket.id));
      });
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        action: "ticket.replied",
        entity: "support_ticket",
        entityId: ticket.id,
        detail: { statusFrom: ticket.status, statusTo: nextStatus },
      });
      return { success: true as const, status: nextStatus };
    }),

  adminUpdateRequest: adminProcedure
    .input(z.object({ requestId: positiveId, status: requestStatusSchema }))
    .mutation(async ({ ctx, input }) => {
      const db = await database();
      const [request] = await db.select({ id: contactRequests.id, status: contactRequests.status })
        .from(contactRequests).where(eq(contactRequests.id, input.requestId)).limit(1);
      if (!request) return { success: false as const, reason: "not_found" as const };
      if (!canTransitionRequest(request.status, input.status)) {
        return { success: false as const, reason: "invalid_transition" as const, from: request.status };
      }
      await db.update(contactRequests).set({ status: input.status, updatedAt: new Date() })
        .where(eq(contactRequests.id, request.id));
      await recordAudit(db, {
        actorUserId: ctx.user.id,
        action: "request.status_changed",
        entity: "contact_request",
        entityId: request.id,
        detail: { from: request.status, to: input.status },
      });
      return { success: true as const, status: input.status };
    }),

  adminAudit: adminProcedure.input(paginationSchema).query(async ({ input }) => {
    const db = await database();
    return db.select().from(auditLog).orderBy(desc(auditLog.createdAt))
      .limit(input.limit).offset(input.offset);
  }),
});
