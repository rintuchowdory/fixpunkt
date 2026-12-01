import { describe, expect, it } from "vitest";
import {
  TICKET_STATUSES,
  allowedRequestTransitions,
  allowedTicketTransitions,
  canPostTicketMessage,
  canTransitionRequest,
  canTransitionTicket,
  isTerminalTicketStatus,
  ticketStatusAfterMessage,
} from "@shared/ticketWorkflow";

describe("ticket message rules", () => {
  it("keeps closed tickets read-only for everyone", () => {
    expect(canPostTicketMessage("closed", "customer")).toBe(false);
    expect(canPostTicketMessage("closed", "admin")).toBe(false);
  });

  it("lets the admin reply to a resolved ticket but not the customer", () => {
    expect(canPostTicketMessage("resolved", "admin")).toBe(true);
    expect(canPostTicketMessage("resolved", "customer")).toBe(false);
  });

  it("allows messages while the ticket is in progress", () => {
    for (const status of ["open", "in_progress", "waiting_customer"] as const) {
      expect(canPostTicketMessage(status, "customer")).toBe(true);
      expect(canPostTicketMessage(status, "admin")).toBe(true);
    }
  });
});

describe("ticket status after a message", () => {
  it("moves a customer reply out of waiting_customer", () => {
    expect(ticketStatusAfterMessage("waiting_customer", "customer")).toBe("in_progress");
  });

  it("does not touch a status a customer reply cannot change", () => {
    expect(ticketStatusAfterMessage("open", "customer")).toBe("open");
    expect(ticketStatusAfterMessage("in_progress", "customer")).toBe("in_progress");
  });

  it("hands the ball back to the customer when the admin answers", () => {
    expect(ticketStatusAfterMessage("open", "admin")).toBe("waiting_customer");
    expect(ticketStatusAfterMessage("in_progress", "admin")).toBe("waiting_customer");
  });

  it("reopens a resolved ticket when the admin replies again", () => {
    expect(ticketStatusAfterMessage("resolved", "admin")).toBe("in_progress");
  });
});

describe("manual status transitions", () => {
  it("treats a no-op update as valid for every status", () => {
    for (const status of TICKET_STATUSES) {
      expect(canTransitionTicket(status, status)).toBe(true);
      expect(allowedTicketTransitions(status)).toContain(status);
    }
  });

  it("requires an explicit reopen from closed", () => {
    expect(canTransitionTicket("closed", "resolved")).toBe(false);
    expect(canTransitionTicket("closed", "in_progress")).toBe(true);
  });

  it("cannot resolve a ticket straight out of the closed state", () => {
    expect(canTransitionTicket("closed", "open")).toBe(true);
    expect(canTransitionTicket("closed", "waiting_customer")).toBe(false);
  });

  it("keeps every advertised transition usable", () => {
    for (const status of TICKET_STATUSES) {
      for (const target of allowedTicketTransitions(status)) {
        expect(canTransitionTicket(status, target)).toBe(true);
      }
    }
  });

  it("treats resolved and closed as terminal for display", () => {
    expect(isTerminalTicketStatus("resolved")).toBe(true);
    expect(isTerminalTicketStatus("closed")).toBe(true);
    expect(isTerminalTicketStatus("waiting_customer")).toBe(false);
  });
});

describe("contact request transitions", () => {
  it("allows approving a new request but not approving a closed one", () => {
    expect(canTransitionRequest("new", "approved")).toBe(true);
    expect(canTransitionRequest("closed", "approved")).toBe(false);
  });

  it("advertises only usable transitions", () => {
    for (const target of allowedRequestTransitions("pending")) {
      expect(canTransitionRequest("pending", target)).toBe(true);
    }
  });
});
