import "dotenv/config";
import { createApp } from "./server/_core/app";

/**
 * Entry point for platforms that detect an Express app by its default export
 * (Vercel builds it into a single function). The long-running server lives in
 * `server/_core/index.ts`, which uses the same `createApp()` factory.
 */
const app = createApp();

export default app;
