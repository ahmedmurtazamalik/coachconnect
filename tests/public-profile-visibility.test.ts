import { describe, expect, it } from "vitest";
import { isPublicAthlete, isPublicCoach } from "@/src/features/profiles/public-identity";

const completeProfile = { latitude: 31.5, longitude: 74.3 };

describe("public profile visibility", () => {
  it("requires a live account, matching role, and complete athlete profile", () => {
    expect(isPublicAthlete({ role: "ATHLETE", deletedAt: null, athleteProfile: completeProfile })).toBe(true);
    expect(isPublicAthlete({ role: "ATHLETE", deletedAt: null, athleteProfile: null })).toBe(false);
    expect(isPublicAthlete({ role: "ATHLETE", deletedAt: null, athleteProfile: { latitude: null, longitude: null } })).toBe(false);
    expect(isPublicAthlete({ role: "ATHLETE", deletedAt: null, athleteProfile: { latitude: Number.NaN, longitude: 74.3 } })).toBe(false);
    expect(isPublicAthlete({ role: "ATHLETE", deletedAt: null, athleteProfile: { latitude: 91, longitude: 74.3 } })).toBe(false);
    expect(isPublicAthlete({ role: "COACH", deletedAt: null, athleteProfile: completeProfile })).toBe(false);
    expect(isPublicAthlete({ role: "DUAL", deletedAt: new Date(), athleteProfile: completeProfile })).toBe(false);
  });

  it("requires a live account, matching role, and complete coach profile", () => {
    expect(isPublicCoach({ role: "DUAL", deletedAt: null, coachProfile: completeProfile })).toBe(true);
    expect(isPublicCoach({ role: "COACH", deletedAt: null, coachProfile: null })).toBe(false);
    expect(isPublicCoach({ role: "COACH", deletedAt: null, coachProfile: { latitude: Number.POSITIVE_INFINITY, longitude: 74.3 } })).toBe(false);
    expect(isPublicCoach({ role: "COACH", deletedAt: null, coachProfile: { latitude: 31.5, longitude: 181 } })).toBe(false);
    expect(isPublicCoach({ role: "ATHLETE", deletedAt: null, coachProfile: completeProfile })).toBe(false);
  });
});
