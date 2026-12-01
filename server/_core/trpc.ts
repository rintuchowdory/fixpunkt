import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import { ZodError } from "zod";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { logger } from "./logger";
import { clientIp, type FixedWindowRateLimiter } from "./rateLimit";
import { requestIdOf } from "./requestLogger";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error, ctx }) {
    const requestId = ctx?.res ? requestIdOf(ctx.res) : undefined;
    if (error.code === "INTERNAL_SERVER_ERROR") {
      // Log the real cause server-side, return a stable message to the browser so
      // SQL and stack details never reach a visitor.
      logger.error("trpc_internal_error", {
        requestId,
        path: shape.data.path,
        cause: error.cause instanceof Error ? error.cause.message : error.message,
      });
      return {
        ...shape,
        message:
          process.env.NODE_ENV === "production"
            ? "Interner Fehler. Bitte versuche es später erneut."
            : error.message,
        data: { ...shape.data, requestId },
      };
    }
    if (error.code === "BAD_REQUEST" && error.cause instanceof ZodError) {
      // tRPC stringifies the whole issue list; the form only needs one readable line.
      const issues = error.cause.issues.map(issue => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      return {
        ...shape,
        message: issues[0]?.message ?? "Bitte prüfe deine Eingaben.",
        data: { ...shape.data, requestId, issues },
      };
    }
    return { ...shape, data: { ...shape.data, requestId } };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);

/**
 * Applies one rate-limit budget per caller. Signed-in callers are counted per
 * account, anonymous callers per IP, so one office network cannot exhaust the
 * budget for everybody behind the same address.
 */
export function rateLimited(limiter: FixedWindowRateLimiter, scope: string) {
  return t.middleware(async opts => {
    const { ctx, next } = opts;
    const caller = ctx.user ? `user:${ctx.user.id}` : `ip:${clientIp(ctx.req)}`;
    const decision = limiter.consume(`${scope}:${caller}`);

    if (ctx.res && !ctx.res.headersSent) {
      ctx.res.setHeader("X-RateLimit-Limit", String(decision.limit));
      ctx.res.setHeader("X-RateLimit-Remaining", String(decision.remaining));
    }

    if (!decision.allowed) {
      logger.warn("rate_limited", {
        requestId: requestIdOf(ctx.res),
        scope,
        caller: ctx.user ? `user:${ctx.user.id}` : "anonymous",
      });
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: "Zu viele Anfragen. Bitte versuche es in einigen Minuten erneut.",
      });
    }

    return next();
  });
}
