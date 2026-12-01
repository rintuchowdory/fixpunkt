/**
 * Support workflow rules shared by the server and the client.
 *
 * The server enforces these rules; the client uses the same functions so the
 * admin and customer views only offer actions that are actually allowed. Keeping
 * one source of truth avoids the classic drift where the UI offers a status the
 * API rejects (or worse, silently accepts).
 */

export const TICKET_STATUSES = [
  "open",
  "in_progress",
  "waiting_customer",
  "resolved",
  "closed",
] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const REQUEST_STATUSES = [
  "new",
  "pending",
  "in_progress",
  "approved",
  "rejected",
  "closed",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export type TicketActor = "customer" | "admin";

/**
 * Manual status changes an administrator may perform. Every status is allowed to
 * stay where it is (a no-op update is harmless and keeps the select usable).
 */
const TICKET_TRANSITIONS: Record<TicketStatus, readonly TicketStatus[]> = {
  open: ["in_progress", "waiting_customer", "resolved", "closed"],
  in_progress: ["open", "waiting_customer", "resolved", "closed"],
  waiting_customer: ["open", "in_progress", "resolved", "closed"],
  // Reopening a resolved ticket is a real support case; a closed ticket needs an
  // explicit reopen instead of an accidental message.
  resolved: ["in_progress", "closed"],
  closed: ["open", "in_progress"],
};

const REQUEST_TRANSITIONS: Record<RequestStatus, readonly RequestStatus[]> = {
  new: ["pending", "in_progress", "approved", "rejected", "closed"],
  pending: ["new", "in_progress", "approved", "rejected", "closed"],
  in_progress: ["pending", "approved", "rejected", "closed"],
  approved: ["in_progress", "closed"],
  rejected: ["in_progress", "closed"],
  closed: ["new", "in_progress"],
};

/** Statuses an administrator can move a ticket to, including the current one. */
export function allowedTicketTransitions(from: TicketStatus): TicketStatus[] {
  return [from, ...TICKET_TRANSITIONS[from]];
}

export function canTransitionTicket(from: TicketStatus, to: TicketStatus): boolean {
  if (from === to) return true;
  return TICKET_TRANSITIONS[from].includes(to);
}

/** Statuses an administrator can move a contact request to, including the current one. */
export function allowedRequestTransitions(from: RequestStatus): RequestStatus[] {
  return [from, ...REQUEST_TRANSITIONS[from]];
}

export function canTransitionRequest(from: RequestStatus, to: RequestStatus): boolean {
  if (from === to) return true;
  return REQUEST_TRANSITIONS[from].includes(to);
}

/**
 * Whether a participant may add a message to the thread in its current state.
 * A closed ticket is read-only for everyone until it is explicitly reopened.
 */
export function canPostTicketMessage(status: TicketStatus, actor: TicketActor): boolean {
  if (status === "closed") return false;
  if (status === "resolved") return actor === "admin";
  return true;
}

/**
 * The status a ticket moves to when a message is added, so the list view shows
 * whose turn it is without an administrator setting it by hand.
 */
export function ticketStatusAfterMessage(
  status: TicketStatus,
  actor: TicketActor,
): TicketStatus {
  if (actor === "customer") {
    return status === "waiting_customer" ? "in_progress" : status;
  }
  // Any admin answer hands the ticket back to the customer, so the overview shows
  // whose turn it is without an extra manual click.
  if (status === "resolved") return "in_progress";
  return "waiting_customer";
}

export function isTerminalTicketStatus(status: TicketStatus): boolean {
  return status === "resolved" || status === "closed";
}
