import { describe, expect, it } from "vitest";
import {
  appointmentSchema,
  inquirySchema,
  paginationSchema,
  parseAppointmentSlot,
  sanitizeText,
  ticketCreateSchema,
} from "@shared/validation";

const validInquiry = {
  name: "Anna Beispiel",
  email: "Anna.Beispiel@Example.COM",
  message: "Mein Laptop startet nicht mehr.",
};

describe("sanitizeText", () => {
  it("trims, normalises line endings and strips control characters", () => {
    expect(sanitizeText("  Hallo\u0000 Welt\r\nZeile 2  ")).toBe("Hallo Welt\nZeile 2");
  });

  it("collapses long runs of blank lines", () => {
    expect(sanitizeText("a\n\n\n\n\n\nb")).toBe("a\n\n\nb");
  });
});

describe("inquiry schema", () => {
  it("accepts a normal inquiry and lowercases the email", () => {
    const parsed = inquirySchema.parse(validInquiry);
    expect(parsed.email).toBe("anna.beispiel@example.com");
    expect(parsed.name).toBe("Anna Beispiel");
  });

  it("rejects a message that is only whitespace or control characters", () => {
    expect(() => inquirySchema.parse({ ...validInquiry, message: " \u0000\t " })).toThrow();
  });

  it("rejects an invalid email address", () => {
    expect(() => inquirySchema.parse({ ...validInquiry, email: "anna@" })).toThrow();
  });

  it("rejects an oversized message instead of silently truncating it", () => {
    expect(() => inquirySchema.parse({ ...validInquiry, message: "x".repeat(10_001) })).toThrow();
  });

  it("rejects a phone number with letters", () => {
    expect(() => inquirySchema.parse({ ...validInquiry, phone: "ruf mich an" })).toThrow();
  });

  it("accepts a typical German phone number and normalises an empty one", () => {
    expect(inquirySchema.parse({ ...validInquiry, phone: "+49 241 1234567" }).phone)
      .toBe("+49 241 1234567");
    expect(inquirySchema.parse({ ...validInquiry, phone: "   " }).phone).toBeUndefined();
  });

  it("passes the honeypot through so the route can drop the submission", () => {
    expect(inquirySchema.parse({ ...validInquiry, website: "https://spam.example" }).website)
      .toBe("https://spam.example");
  });
});

describe("appointment slots", () => {
  const now = new Date("2026-12-01T10:00:00");

  it("accepts a slot in the future", () => {
    expect(parseAppointmentSlot("2026-12-05T14:30", now)?.getDate()).toBe(5);
  });

  it("tolerates a slot from earlier today (clock skew, slow form fill)", () => {
    expect(parseAppointmentSlot("2026-12-01T08:00", now)).not.toBeNull();
  });

  it("rejects a slot clearly in the past", () => {
    expect(parseAppointmentSlot("2026-11-01T08:00", now)).toBeNull();
  });

  it("rejects a slot more than a year out", () => {
    expect(parseAppointmentSlot("2028-01-05T14:30", now)).toBeNull();
  });

  it("rejects free text and impossible dates", () => {
    expect(parseAppointmentSlot("irgendwann nächste Woche", now)).toBeNull();
    expect(parseAppointmentSlot("2026-02-31T10:00", now)).toBeNull();
  });

  it("is enforced by the appointment schema", () => {
    expect(() =>
      appointmentSchema.parse({ ...validInquiry, preferredDate: "bald mal" }),
    ).toThrow();
  });
});

describe("ticket schema", () => {
  it("defaults the channel to a support ticket", () => {
    expect(ticketCreateSchema.parse({ subject: "WLAN", message: "Kein Netz" }).channel)
      .toBe("ticket");
  });

  it("rejects an empty subject", () => {
    expect(() => ticketCreateSchema.parse({ subject: "   ", message: "Kein Netz" })).toThrow();
  });
});

describe("pagination", () => {
  it("applies safe defaults when nothing is passed", () => {
    expect(paginationSchema.parse(undefined)).toEqual({ limit: 50, offset: 0 });
  });

  it("caps the page size so one request cannot dump the table", () => {
    expect(() => paginationSchema.parse({ limit: 5000 })).toThrow();
    expect(paginationSchema.parse({ limit: 10, offset: 20 })).toEqual({ limit: 10, offset: 20 });
  });
});
