import express, { type Express } from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { requestLogger } from "./requestLogger";
import { securityHeaders } from "./securityHeaders";
import { createApiLimiter, expressRateLimit } from "./rateLimit";
import { checkDatabase } from "../db";

/** Largest JSON body the API accepts; uploads use the platform storage API. */
const JSON_BODY_LIMIT = "2mb";

function trustProxySetting() {
  const configured = process.env.TRUST_PROXY;
  if (configured) {
    if (configured === "true") return 1;
    const hops = Number.parseInt(configured, 10);
    return Number.isFinite(hops) ? hops : configured;
  }
  // Production runs behind a hosting platform proxy, so the client address is
  // one hop away. Local development talks to the socket directly.
  return process.env.NODE_ENV === "production" ? 1 : false;
}

/**
 * Builds the HTTP application without binding a port and without serving the
 * client bundle, so the same routes can run behind a long-lived Node process
 * (`server/_core/index.ts`) or a serverless function (`api/index.ts`).
 */
export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", trustProxySetting());
  app.use(requestLogger());
  app.use(securityHeaders());

  // Uploads go through the platform storage service, not through this JSON API.
  app.use(express.json({ limit: JSON_BODY_LIMIT }));
  app.use(express.urlencoded({ limit: JSON_BODY_LIMIT, extended: true }));

  // Liveness: the process answers at all. Readiness: the database answers too.
  app.get("/api/health", async (_req, res) => {
    const database = await checkDatabase();
    res.json({
      status: database.ok ? "ok" : "degraded",
      uptimeSeconds: Math.round(process.uptime()),
      version: process.env.APP_VERSION ?? "1.0.0",
      database: { ok: database.ok, latencyMs: database.latencyMs },
    });
  });

  app.get("/api/ready", async (_req, res) => {
    const database = await checkDatabase();
    res.status(database.ok ? 200 : 503).json({ ready: database.ok, database: { ok: database.ok } });
  });

  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });

  registerOAuthRoutes(app);

  // Coarse safety net for the whole JSON API; individual procedures add their own
  // tighter budgets.
  app.use("/api", expressRateLimit(createApiLimiter(), "api"));

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Unknown API paths answer as JSON instead of falling through to the SPA shell.
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "not_found" });
  });

  return app;
}
