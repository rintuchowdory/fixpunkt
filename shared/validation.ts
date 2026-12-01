import { z } from "zod";

/**
 * Input contracts shared by the API and the forms. Validation lives here so a
 * limit can never drift between the browser (`maxLength`) and the server.
 */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Removes control characters, normalises line endings and trims the edges. */
export function sanitizeText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL_CHARS, "")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export const FIELD_LIMITS = {
  name: 160,
  email: 320,
  phone: 40,
  subject: 200,
  message: 10_000,
  body: 10_000,
} as const;

/** A required, length-checked text field that is sanitised before validation. */
const cleanText = (min: number, max: number, requiredMessage: string) =>
  z
    .string()
    // Reject absurd payloads before doing any string work on them.
    .max(max * 4)
    .transform(sanitizeText)
    .refine(value => value.length >= min, { message: requiredMessage })
    .refine(value => value.length <= max, {
      message: `Der Text darf höchstens ${max} Zeichen enthalten.`,
    });

const optionalCleanText = (max: number) =>
  z
    .string()
    .max(max * 4)
    .transform(sanitizeText)
    .refine(value => value.length <= max, {
      message: `Der Text darf höchstens ${max} Zeichen enthalten.`,
    })
    .optional();

export const emailField = z
  .string()
  .max(FIELD_LIMITS.email)
  .transform(normalizeEmail)
  .pipe(z.string().email("Bitte gib eine gültige E-Mail-Adresse an."));

/** Optional phone number; an empty string means "not provided". */
export const phoneField = z
  .string()
  .max(FIELD_LIMITS.phone * 2)
  .transform(sanitizeText)
  .refine(value => value === "" || /^[+0-9][0-9 ()/.-]{4,39}$/.test(value), {
    message: "Die Telefonnummer enthält ungültige Zeichen.",
  })
  .optional()
  .transform(value => (value && value.length > 0 ? value : undefined));

/** Honeypot field: real users never fill it, so a value marks an automated post. */
export const honeypotField = z.string().max(200).optional();

export const APPOINTMENT_SLOT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/**
 * A wish slot is a local date-time from `<input type="datetime-local">`. It has to
 * parse, must not be in the past (a few hours of tolerance for slow form fills
 * and clock skew) and must stay inside a year.
 */
export function parseAppointmentSlot(
  value: string,
  now: Date = new Date(),
): Date | null {
  if (!APPOINTMENT_SLOT_PATTERN.test(value)) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const twelveHours = 12 * 60 * 60 * 1000;
  const oneYear = 366 * 24 * 60 * 60 * 1000;
  if (parsed.getTime() < now.getTime() - twelveHours) return null;
  if (parsed.getTime() > now.getTime() + oneYear) return null;
  return parsed;
}

export const preferredDateField = z
  .string()
  .max(40)
  .transform(sanitizeText)
  .refine(value => parseAppointmentSlot(value) !== null, {
    message: "Bitte wähle einen gültigen Wunschtermin in der Zukunft.",
  });

export const inquirySchema = z.object({
  name: cleanText(1, FIELD_LIMITS.name, "Bitte gib deinen Namen an."),
  email: emailField,
  phone: phoneField,
  subject: optionalCleanText(FIELD_LIMITS.subject),
  message: cleanText(1, FIELD_LIMITS.message, "Bitte beschreibe kurz dein Anliegen."),
  website: honeypotField,
});

export const appointmentSchema = inquirySchema.extend({
  preferredDate: preferredDateField,
});

export const ticketCreateSchema = z.object({
  channel: z.enum(["ticket", "chat"]).default("ticket"),
  subject: cleanText(1, FIELD_LIMITS.subject, "Bitte gib einen Betreff an."),
  message: cleanText(1, FIELD_LIMITS.body, "Bitte beschreibe kurz dein Anliegen."),
});

export const ticketMessageSchema = z.object({
  ticketId: z.number().int().positive(),
  body: cleanText(1, FIELD_LIMITS.body, "Bitte gib eine Nachricht ein."),
});

export const paginationSchema = z
  .object({
    limit: z.number().int().min(1).max(100).optional(),
    offset: z.number().int().min(0).max(100_000).optional(),
  })
  .optional()
  .transform(value => ({
    limit: value?.limit ?? 50,
    offset: value?.offset ?? 0,
  }));

export type InquiryInput = z.infer<typeof inquirySchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
