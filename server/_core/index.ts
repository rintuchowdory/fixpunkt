import "dotenv/config";
import { createServer } from "http";
import { createApp } from "./app";
import { serveStatic, setupVite } from "./vite";
import { logger } from "./logger";

async function startServer() {
  const app = createApp();
  const server = createServer(app);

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
