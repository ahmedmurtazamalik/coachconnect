import { describe, expect, it, vi } from "vitest";
import { assertOnboardedTransactionRole, assertProfileMutationEligibility } from "@/src/features/auth/transaction-guards";

function txWith(user: unknown) {
  return { user: { findUnique: vi.fn().mockResolvedValue(user) } } as never;
}

const athleteProfile = { latitude: 31.5, longitude: 74.3 };
describe("transaction authorization guards", () => {
  it("rejects a soft-deleted actor inside the authoritative transaction", async () => {
    const tx = txWith({ id: "user", role: "ATHLETE", deletedAt: new Date(), athleteProfile, coachProfile: null });
    await expect(assertOnboardedTransactionRole(tx, "user", "ATHLETE")).rejects.toThrow("ACTOR_NOT_ELIGIBLE");
  });

  it("requires both complete profiles for a dual actor", async () => {
    const tx = txWith({ id: "user", role: "DUAL", deletedAt: null, athleteProfile, coachProfile: { latitude: null, longitude: null } });
    await expect(assertOnboardedTransactionRole(tx, "user", "ATHLETE")).rejects.toThrow("ACTOR_NOT_ONBOARDED");
  });

  it("allows a dual user to create the missing coach profile only when the athlete counterpart is complete", async () => {
    const tx = txWith({ id: "user", role: "DUAL", deletedAt: null, athleteProfile, coachProfile: null });
    await expect(assertProfileMutationEligibility(tx, "user", "COACH")).resolves.toMatchObject({ role: "DUAL" });
  });
});
