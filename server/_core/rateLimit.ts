import type { RequestHandler } from "express";

/**
 * In-process fixed-window rate limiting.
 *
 * The app runs as a single Node process behind the platform proxy, so a small
 * in-memory counter is enough to stop form spam and accidental hammering. It is
 * deliberately not a distributed limiter: if the app is ever scaled to several
 * instances, each one keeps its own budget (documented in the README).
 */

export type RateLimitDecision = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterMs: number;
};

export type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  /** Upper bound for tracked keys; oldest entries are dropped beyond it. */
  maxKeys?: number;
};

type Bucket = { count: number; resetAt: number };

export class FixedWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  readonly limit: number;
  readonly windowMs: number;
  private readonly maxKeys: number;

  constructor(options: RateLimiterOptions) {
    if (!Number.isInteger(options.limit) || options.limit < 1) {
      throw new Error("Rate limit must be a positive integer");
    }
    if (!Number.isInteger(options.windowMs) || options.windowMs < 1) {
      throw new Error("Rate limit window must be a positive integer");
    }
    this.limit = options.limit;
    this.windowMs = options.windowMs;
    this.maxKeys = options.maxKeys ?? 10_000;
  }

  consume(key: string, now: number = Date.now()): RateLimitDecision {
    const bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      const fresh: Bucket = { count: 1, resetAt: now + this.windowMs };
      this.buckets.delete(key);
      this.buckets.set(key, fresh);
      this.enforceCapacity(now);
      return {
        allowed: true,
        limit: this.limit,
        remaining: Math.max(0, this.limit - 1),
        resetAt: fresh.resetAt,
        retryAfterMs: 0,
      };
    }

    if (bucket.count >= this.limit) {
      return {
        allowed: false,
        limit: this.limit,
        remaining: 0,
        resetAt: bucket.resetAt,
        retryAfterMs: Math.max(0, bucket.resetAt - now),
      };
    }

    bucket.count += 1;
    return {
      allowed: true,
      limit: this.limit,
      remaining: Math.max(0, this.limit - bucket.count),
      resetAt: bucket.resetAt,
      retryAfterMs: 0,
    };
  }

  /** Number of tracked keys; used by tests and diagnostics. */
  get size(): number {
    return this.buckets.size;
  }

  reset(): void {
    this.buckets.clear();
  }

  private enforceCapacity(now: number): void {
    if (this.buckets.size <= this.maxKeys) return;
    for (const [key, bucket] of this.buckets) {
      if (bucket.resetAt <= now) this.buckets.delete(key);
    }
    // Still over budget: drop the oldest windows first (Map keeps insertion order).
    while (this.buckets.size > this.maxKeys) {
      const oldest = this.buckets.keys().next();
      if (oldest.done) break;
      this.buckets.delete(oldest.value);
    }
  }
}

export function clientIp(req: {
  ip?: string;
  socket?: { remoteAddress?: string };
}): string {
  const address = req.ip || req.socket?.remoteAddress;
  if (!address) return "unknown";
  // Normalise IPv4-mapped IPv6 so one client cannot occupy two buckets.
  return address.startsWith("::ffff:") ? address.slice(7) : address;
}

function envInt(name: string, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(process.env[name] ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
}

/** Per-IP budget for the public forms. Override with FORM_RATE_LIMIT_* env vars. */
export function createFormLimiter(): FixedWindowRateLimiter {
  return new FixedWindowRateLimiter({
    limit: envInt("FORM_RATE_LIMIT_MAX", 20, 1, 1000),
    windowMs: envInt("FORM_RATE_LIMIT_WINDOW_MS", 15 * 60 * 1000, 1000, 24 * 60 * 60 * 1000),
  });
}

/** Per-user budget for creating tickets and posting messages. */
export function createTicketLimiter(): FixedWindowRateLimiter {
  return new FixedWindowRateLimiter({
    limit: envInt("TICKET_RATE_LIMIT_MAX", 30, 1, 1000),
    windowMs: envInt("TICKET_RATE_LIMIT_WINDOW_MS", 60 * 60 * 1000, 1000, 24 * 60 * 60 * 1000),
  });
}

/** Coarse safety net in front of the whole JSON API. */
export function createApiLimiter(): FixedWindowRateLimiter {
  return new FixedWindowRateLimiter({
    limit: envInt("API_RATE_LIMIT_MAX", 300, 10, 100_000),
    windowMs: envInt("API_RATE_LIMIT_WINDOW_MS", 60 * 1000, 1000, 60 * 60 * 1000),
  });
}

export function expressRateLimit(
  limiter: FixedWindowRateLimiter,
  scope: string,
  message = "Zu viele Anfragen. Bitte versuche es in einigen Minuten erneut.",
): RequestHandler {
  return (req, res, next) => {
    const decision = limiter.consume(`${scope}:${clientIp(req)}`);
    res.setHeader("X-RateLimit-Limit", String(decision.limit));
    res.setHeader("X-RateLimit-Remaining", String(decision.remaining));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(decision.resetAt / 1000)));
    if (!decision.allowed) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil(decision.retryAfterMs / 1000))));
      res.status(429).json({ error: "rate_limited", message });
      return;
    }
    next();
  };
}
