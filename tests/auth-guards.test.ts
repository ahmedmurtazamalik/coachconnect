import { beforeEach, describe, expect, it, vi } from "vitest";

const { getServerSessionMock, findUniqueMock, redirectMock } = vi.hoisted(() => ({
  getServerSessionMock: vi.fn(),
  findUniqueMock: vi.fn(),
  redirectMock: vi.fn((path: string) => { throw new Error(`REDIRECT:${path}`); }),
}));

vi.mock("next-auth", () => ({ getServerSession: getServerSessionMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/src/features/auth/config", () => ({ getAuthOptions: () => ({}) }));
vi.mock("@/src/lib/prisma", () => ({ prisma: { user: { findUnique: findUniqueMock } } }));

import { requireOnboardedRole, requireUser } from "@/src/features/auth/guards";

describe("live authenticated user guard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("uses the current database role after an athlete becomes dual", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "user-1", name: "Alex", email: "alex@example.test", role: "ATHLETE" } });
    findUniqueMock.mockResolvedValue({ id: "user-1", name: "Alex", email: "alex@example.test", role: "DUAL", deletedAt: null });

    await expect(requireUser()).resolves.toMatchObject({ id: "user-1", role: "DUAL" });
  });

  it("rejects a stale session after account deletion", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "user-1", role: "COACH" } });
    findUniqueMock.mockResolvedValue({ id: "user-1", name: "Deleted user", email: "deleted@example.test", role: "COACH", deletedAt: new Date() });

    await expect(requireUser()).rejects.toThrow("REDIRECT:/auth/sign-in");
  });

  it("requires both profiles before a dual user can invoke protected role actions", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "user-1", role: "DUAL" } });
    findUniqueMock
      .mockResolvedValueOnce({ id: "user-1", name: "Alex", email: "alex@example.test", role: "DUAL", deletedAt: null })
      .mockResolvedValueOnce({ athleteProfile: { userId: "user-1" }, coachProfile: null });
    await expect(requireOnboardedRole("ATHLETE")).rejects.toThrow("REDIRECT:/dashboard?onboarding=required");
  });
});
