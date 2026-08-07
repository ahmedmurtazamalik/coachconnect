import { describe, expect, it, vi } from "vitest";
import { athleteProfileSchema } from "@/src/features/athletes/schemas";
import { completeAthleteProfile } from "@/src/features/athletes/service";

const validProfile = {
  bio: "I am building consistent running habits and preparing for my first organized race.",
  sports: ["Running"] as const,
  experienceLevel: "Beginner" as const,
  locationLabel: "Central Austin",
  latitude: 30.2672,
  longitude: -97.7431,
  goals: "Build endurance and improve pacing without overtraining.",
};

describe("athlete profile validation", () => {
  it("accepts a complete bounded public athlete profile", () => {
    expect(athleteProfileSchema.parse(validProfile)).toEqual(validProfile);
  });

  it("rejects a coach before writing an athlete profile", async () => {
    const upsert = vi.fn();

    await expect(completeAthleteProfile(validProfile, { id: "coach-1", role: "COACH" }, { upsert })).rejects.toThrow("ATHLETE_ROLE_REQUIRED");
    expect(upsert).not.toHaveBeenCalled();
  });

  it("writes a validated profile for the authenticated athlete identity", async () => {
    const upsert = vi.fn().mockResolvedValue({ userId: "athlete-1" });

    await completeAthleteProfile(validProfile, { id: "athlete-1", role: "ATHLETE" }, { upsert });

    expect(upsert).toHaveBeenCalledWith("athlete-1", validProfile);
  });
});
