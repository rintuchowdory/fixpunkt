import { describe, expect, it } from "vitest";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(role: AuthenticatedUser["role"] | null): TrpcContext {
  const user: AuthenticatedUser | null = role
    ? {
        id: 17,
        openId: "portal-test-user",
        email: "portal-test@example.com",
        name: "Portal Test",
        loginMethod: "manus",
        role,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      }
    : null;

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("customer support portal access", () => {
  it("requires sign-in before a customer can list tickets", async () => {
    const caller = appRouter.createCaller(createContext(null));

    await expect(caller.support.myTickets()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("blocks regular customers from admin ticket and request views", async () => {
    const caller = appRouter.createCaller(createContext("user"));

    await expect(caller.support.adminAppointments()).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(caller.support.adminTickets()).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});
