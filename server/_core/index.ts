import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { logger } from "./logger";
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
  // Production runs behind the hosting platform proxy, so the client address is
  // one hop away. Local development talks to the socket directly.
  return process.env.NODE_ENV === "production" ? 1 : false;
}

async function startServer() {
  const app = express();
  const server = createServer(app);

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

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => {
    logger.error("server_failed", { cause: error.message });
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () => logger.info("server_listening", { port }));

  const shutdown = (signal: string) => {
    logger.info("server_shutdown", { signal });
    server.close(() => process.exit(0));
    // Do not let a stuck keep-alive connection block a deploy forever.
    setTimeout(() => process.exit(0), 10_000).unref();
  };
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch(error => {
  logger.error("startup_failed", { cause: error instanceof Error ? error.message : "unknown" });
  process.exit(1);
});
