import { describe, expect, it, vi } from "vitest";
import { securityHeaders } from "./_core/securityHeaders";
import { logger } from "./_core/logger";

function runMiddleware(production: boolean) {
  const headers: Record<string, string> = {};
  const res = {
    setHeader: (name: string, value: string) => {
      headers[name.toLowerCase()] = value;
    },
  };
  const next = vi.fn();
  securityHeaders({ production })({} as never, res as never, next);
  return { headers, next };
}

describe("securityHeaders", () => {
  it("sets the baseline headers on every response", () => {
    const { headers, next } = runMiddleware(false);
    expect(next).toHaveBeenCalledOnce();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
  });

  it("only advertises HSTS in production", () => {
    expect(runMiddleware(false).headers["strict-transport-security"]).toBeUndefined();
    expect(runMiddleware(true).headers["strict-transport-security"]).toContain("max-age=");
  });
});

describe("logger", () => {
  it("redacts credential-shaped fields", () => {
    const write = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    vi.stubEnv("LOG_LEVEL", "debug");
    try {
      logger.info("test_event", { apiToken: "super-secret", requestId: "abc", status: 200 });
      const line = String(write.mock.calls[0]?.[0] ?? "");
      const payload = JSON.parse(line);
      expect(payload.apiToken).toBe("[redacted]");
      expect(payload.requestId).toBe("abc");
      expect(payload.status).toBe(200);
      expect(line).not.toContain("super-secret");
    } finally {
      write.mockRestore();
      vi.unstubAllEnvs();
    }
  });
});
