import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import { logger } from "./logger";

const REQUEST_ID_HEADER = "x-request-id";

function incomingRequestId(value: string | string[] | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  // Only accept a sane, caller-supplied correlation id.
  return /^[A-Za-z0-9._:-]{8,64}$/.test(raw) ? raw : null;
}

/**
 * Assigns a request id, echoes it back for support tickets, and writes one access
 * log line per request. The query string is deliberately not logged: it can carry
 * personal data.
 */
export function requestLogger(): RequestHandler {
  return (req, res, next) => {
    const requestId = incomingRequestId(req.headers[REQUEST_ID_HEADER]) ?? randomUUID();
    res.locals.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);

    const startedAt = process.hrtime.bigint();
    res.on("finish", () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      // originalUrl keeps the mount prefix (/api/trpc/...) and drops the query string.
      const path = req.originalUrl.split("?")[0];
      logger.info("http_request", {
        requestId,
        method: req.method,
        path,
        status: res.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      });
    });
    next();
  };
}

export function requestIdOf(res: { locals?: Record<string, unknown> }): string | undefined {
  const value = res.locals?.requestId;
  return typeof value === "string" ? value : undefined;
}
