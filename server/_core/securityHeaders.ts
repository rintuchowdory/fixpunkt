import type { RequestHandler } from "express";

export type SecurityHeaderOptions = {
  /** Adds HSTS; only meaningful when the site is served over HTTPS. */
  production?: boolean;
};

/**
 * Baseline response headers for a public website with a JSON API.
 *
 * No Content-Security-Policy is set on purpose: the hosting platform injects its
 * own editor/analytics scripts and the site loads Google Fonts, so a policy that
 * is strict enough to be worth having would break the preview. That trade-off is
 * documented in the README instead of shipping a decorative header.
 */
export function securityHeaders(options: SecurityHeaderOptions = {}): RequestHandler {
  const production = options.production ?? process.env.NODE_ENV === "production";
  return (_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    );
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    if (production) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  };
}
