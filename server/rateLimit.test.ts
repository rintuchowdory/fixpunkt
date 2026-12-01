import { describe, expect, it } from "vitest";
import { FixedWindowRateLimiter, clientIp } from "./_core/rateLimit";

const windowMs = 60_000;

describe("FixedWindowRateLimiter", () => {
  it("allows exactly the configured budget and then blocks", () => {
    const limiter = new FixedWindowRateLimiter({ limit: 3, windowMs });
    const start = 1_000_000;

    expect(limiter.consume("ip:a", start).remaining).toBe(2);
    expect(limiter.consume("ip:a", start + 1).remaining).toBe(1);
    expect(limiter.consume("ip:a", start + 2).remaining).toBe(0);

    const blocked = limiter.consume("ip:a", start + 3);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(windowMs - 3);
  });

  it("keeps budgets separate per key", () => {
    const limiter = new FixedWindowRateLimiter({ limit: 1, windowMs });
    expect(limiter.consume("ip:a", 0).allowed).toBe(true);
    expect(limiter.consume("ip:b", 0).allowed).toBe(true);
    expect(limiter.consume("ip:a", 0).allowed).toBe(false);
  });

  it("resets the budget once the window has passed", () => {
    const limiter = new FixedWindowRateLimiter({ limit: 1, windowMs });
    expect(limiter.consume("ip:a", 0).allowed).toBe(true);
    expect(limiter.consume("ip:a", windowMs - 1).allowed).toBe(false);
    expect(limiter.consume("ip:a", windowMs).allowed).toBe(true);
  });

  it("drops expired keys instead of growing without bound", () => {
    const limiter = new FixedWindowRateLimiter({ limit: 5, windowMs, maxKeys: 3 });
    for (let i = 0; i < 10; i += 1) limiter.consume(`ip:${i}`, i);
    expect(limiter.size).toBeLessThanOrEqual(3);
    // A fresh key still gets a full budget.
    expect(limiter.consume("ip:fresh", 100).remaining).toBe(4);
  });

  it("rejects nonsensical configuration", () => {
    expect(() => new FixedWindowRateLimiter({ limit: 0, windowMs })).toThrow();
    expect(() => new FixedWindowRateLimiter({ limit: 1, windowMs: 0 })).toThrow();
  });
});

describe("clientIp", () => {
  it("normalises IPv4-mapped IPv6 addresses so one client keeps one bucket", () => {
    expect(clientIp({ ip: "::ffff:203.0.113.7" })).toBe("203.0.113.7");
    expect(clientIp({ ip: "203.0.113.7" })).toBe("203.0.113.7");
  });

  it("falls back to the socket address and then to a shared key", () => {
    expect(clientIp({ socket: { remoteAddress: "198.51.100.4" } })).toBe("198.51.100.4");
    expect(clientIp({})).toBe("unknown");
  });
});
