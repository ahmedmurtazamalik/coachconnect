import { beforeEach, describe, expect, it, vi } from "vitest";

const { getServerSessionMock } = vi.hoisted(() => ({ getServerSessionMock: vi.fn() }));
vi.mock("next-auth", () => ({ getServerSession: getServerSessionMock }));
vi.mock("@/src/features/auth/config", () => ({ getAuthOptions: vi.fn(() => ({ providers: [] })) }));

import { getSiteHeaderUser } from "@/src/features/auth/header";

beforeEach(() => getServerSessionMock.mockReset());

describe("shared header session", () => {
  it("returns the safe authenticated user for shared public pages", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "athlete-1", name: "Alex Morgan", role: "ATHLETE", email: "private@example.test" } });
    await expect(getSiteHeaderUser()).resolves.toEqual({ name: "Alex Morgan", role: "ATHLETE" });
  });

  it("returns undefined for an anonymous visitor", async () => {
    getServerSessionMock.mockResolvedValue(null);
    await expect(getSiteHeaderUser()).resolves.toBeUndefined();
  });
});