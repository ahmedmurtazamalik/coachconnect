import { describe, expect, it, vi } from "vitest";
import { coachProfileSchema } from "@/src/features/coaches/schemas";
import { completeCoachProfile } from "@/src/features/coaches/service";

const validProfile = {
  headline: "Patient basketball fundamentals",
  bio: "I help athletes build repeatable skills through focused, practical sessions.",
  sports: ["Basketball"] as const,
  specialties: ["Shooting form", "Ball handling"],
  levels: ["Beginner"] as const,
  coachingStyle: "Patient and technical",
  hourlyRateCents: 5500,
  locationLabel: "Northside",
  latitude: 31.5204,
  longitude: 74.3587,
  trainingFormats: ["ONLINE", "IN_PERSON"] as const,
  photoPath: "/coaches/coach-01.jpg",
};

describe("coach profile completion", () => {
  it("validates the complete minimal profile", () => {
    expect(coachProfileSchema.parse(validProfile)).toEqual(validProfile);
  });

  it("creates a profile only for the authenticated coach identity", async () => {
    const upsert = vi.fn().mockResolvedValue({ userId: "coach-1" });

    await completeCoachProfile(validProfile, { id: "coach-1", role: "COACH" }, { upsert });

    expect(upsert).toHaveBeenCalledWith("coach-1", validProfile);
  });

  it("rejects an athlete before writing a coach profile", async () => {
    const upsert = vi.fn();

    await expect(
      completeCoachProfile(validProfile, { id: "athlete-1", role: "ATHLETE" }, { upsert }),
    ).rejects.toThrow("COACH_ROLE_REQUIRED");
    expect(upsert).not.toHaveBeenCalled();
  });
});
