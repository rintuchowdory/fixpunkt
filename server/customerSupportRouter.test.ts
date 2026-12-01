import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";
import type { User } from "../drizzle/schema";

const mockState = vi.hoisted(() => ({
  db: null as any,
  selectResults: [] as unknown[][],
  insertIds: [] as number[],
  insertedValues: [] as unknown[],
  updatedValues: [] as unknown[],
  whereArguments: [] as unknown[],
}));

vi.mock("./db", () => ({ getDb: async () => mockState.db }));

function createUser(role: User["role"] = "user"): User {
  const now = new Date("2026-01-01T12:00:00.000Z");
  return {
    id: 17,
    openId: "portal-test-user",
    email: "portal-test@example.com",
    name: "Portal Test",
    loginMethod: "manus",
    role,
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}

function createCaller(role: User["role"] = "user") {
  const ctx: TrpcContext = {
    user: createUser(role),
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
  return appRouter.createCaller(ctx);
}

function queueSelectResult(rows: unknown[]) {
  mockState.selectResults.push(rows);
}

beforeEach(() => {
  mockState.selectResults = [];
  mockState.insertIds = [];
  mockState.insertedValues = [];
  mockState.updatedValues = [];
  mockState.whereArguments = [];

  mockState.db = {
    select: () => {
      const rows = mockState.selectResults.shift() ?? [];
      const query: any = {
        from: () => query,
        where: (condition: unknown) => {
          mockState.whereArguments.push(condition);
          return query;
        },
        limit: async () => rows,
        orderBy: async () => rows,
      };
      return query;
    },
    insert: () => ({
      values: async (value: unknown) => {
        mockState.insertedValues.push(value);
        return [{ insertId: mockState.insertIds.shift() ?? 0 }];
      },
    }),
    update: () => ({
      set: (value: unknown) => {
        mockState.updatedValues.push(value);
        return { where: async () => [] };
      },
    }),
  };
});

describe("customer support portal API", () => {
  it("stores a validated contact inquiry", async () => {
    mockState.insertIds.push(41);
    const result = await appRouter.createCaller({ ...createCallerContext(), user: null }).support.submitInquiry({
      name: "Ada Example",
      email: "ada@example.test",
      subject: "Computerhilfe",
      message: "Mein Rechner startet nicht.",
    });

    expect(result).toEqual({ id: 41, accepted: true });
    expect(mockState.insertedValues[0]).toMatchObject({ kind: "inquiry", status: "new", name: "Ada Example" });
  });

  it("stores appointment requests as pending and keeps the preferred date", async () => {
    mockState.insertIds.push(42);
    const result = await appRouter.createCaller({ ...createCallerContext(), user: null }).support.requestAppointment({
      name: "Ada Example",
      email: "ada@example.test",
      subject: "Computerhilfe",
      message: "Bitte um Hilfe bei der Einrichtung.",
      preferredDate: "2026-12-10T14:30",
    });

    expect(result).toEqual({ id: 42, status: "pending" });
    expect(mockState.insertedValues[0]).toMatchObject({
      kind: "appointment",
      status: "pending",
      preferredDate: "2026-12-10T14:30",
    });
  });

  it("returns the authenticated customer's ticket list", async () => {
    const tickets = [{ id: 3, userId: 17, subject: "WLAN", status: "open" }];
    queueSelectResult(tickets);

    await expect(createCaller().support.myTickets()).resolves.toEqual(tickets);
    expect(mockState.whereArguments).toHaveLength(1);
  });

  it("returns a ticket thread when it belongs to the customer", async () => {
    const ticket = { id: 3, userId: 17, subject: "WLAN", status: "open" };
    const messages = [{ id: 9, ticketId: 3, authorType: "customer", body: "Kein WLAN" }];
    queueSelectResult([ticket]);
    queueSelectResult(messages);

    await expect(createCaller().support.getTicket({ ticketId: 3 })).resolves.toEqual({ ...ticket, messages });
    expect(mockState.whereArguments).toHaveLength(2);
  });

  it("does not return another customer's ticket thread", async () => {
    queueSelectResult([]);

    await expect(createCaller().support.getTicket({ ticketId: 999 })).resolves.toBeNull();
    expect(mockState.selectResults).toHaveLength(0);
    expect(mockState.whereArguments).toHaveLength(1);
  });

  it("creates a ticket and its first customer message", async () => {
    mockState.insertIds.push(55);
    const result = await createCaller().support.createTicket({
      channel: "chat",
      subject: "Druckerhilfe",
      message: "Der Drucker wird nicht gefunden.",
    });

    expect(result).toEqual({ id: 55, status: "open", channel: "chat" });
    expect(mockState.insertedValues).toEqual([
      { userId: 17, channel: "chat", subject: "Druckerhilfe", status: "open" },
      { ticketId: 55, authorUserId: 17, authorType: "customer", body: "Der Drucker wird nicht gefunden." },
    ]);
  });

  it("adds a customer message only to their own ticket", async () => {
    queueSelectResult([{ id: 3, userId: 17 }]);

    await expect(createCaller().support.sendMessage({ ticketId: 3, body: "Ich habe neu gestartet." }))
      .resolves.toEqual({ success: true });
    expect(mockState.insertedValues[0]).toMatchObject({ ticketId: 3, authorUserId: 17, authorType: "customer" });
    expect(mockState.updatedValues).toEqual([{ updatedAt: expect.any(Date) }]);
  });

  it("rejects a message to a ticket owned by someone else", async () => {
    queueSelectResult([]);

    await expect(createCaller().support.sendMessage({ ticketId: 999, body: "Fremdes Ticket" }))
      .resolves.toEqual({ success: false });
    expect(mockState.insertedValues).toHaveLength(0);
  });

  it("lets admins list inquiries, appointment requests, and tickets", async () => {
    const inquiries = [{ id: 1, kind: "inquiry" }];
    const appointments = [{ id: 2, kind: "appointment" }];
    const tickets = [{ id: 3, userId: 17 }];
    queueSelectResult(inquiries);
    queueSelectResult(appointments);
    queueSelectResult(tickets);
    const caller = createCaller("admin");

    await expect(caller.support.adminInquiries()).resolves.toEqual(inquiries);
    await expect(caller.support.adminAppointments()).resolves.toEqual(appointments);
    await expect(caller.support.adminTickets()).resolves.toEqual(tickets);
  });

  it("lets admins inspect the full ticket thread", async () => {
    const ticket = { id: 3, userId: 17, subject: "WLAN" };
    const messages = [{ id: 9, ticketId: 3, authorType: "customer", body: "Kein WLAN" }];
    queueSelectResult([ticket]);
    queueSelectResult(messages);

    await expect(createCaller("admin").support.adminGetTicket({ ticketId: 3 }))
      .resolves.toEqual({ ...ticket, messages });
  });

  it("updates ticket status", async () => {
    await expect(createCaller("admin").support.adminUpdateTicket({ ticketId: 3, status: "resolved" }))
      .resolves.toEqual({ success: true });
    expect(mockState.updatedValues).toEqual([{ status: "resolved", updatedAt: expect.any(Date) }]);
  });

  it("sends an admin reply and updates the ticket timestamp", async () => {
    queueSelectResult([{ id: 3 }]);

    await expect(createCaller("admin").support.adminReply({ ticketId: 3, body: "Wir melden uns." }))
      .resolves.toEqual({ success: true });
    expect(mockState.insertedValues[0]).toEqual({ ticketId: 3, authorUserId: 17, authorType: "admin", body: "Wir melden uns." });
    expect(mockState.updatedValues).toEqual([{ updatedAt: expect.any(Date) }]);
  });

  it("changes the status of a contact or appointment request", async () => {
    await expect(createCaller("admin").support.adminUpdateRequest({ requestId: 42, status: "approved" }))
      .resolves.toEqual({ success: true });
    expect(mockState.updatedValues).toEqual([{ status: "approved", updatedAt: expect.any(Date) }]);
  });
});

function createCallerContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}
