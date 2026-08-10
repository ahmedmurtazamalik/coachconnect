import { describe, expect, it } from "vitest";
import { coachProfileSchema, coachSearchSchema, coachSports } from "@/src/features/coaches/schemas";
import { filterCoachSummaries, filterCoachSummariesByIntent } from "@/src/features/coaches/service";

const coaches = [
  {
    id: "coach-1",
    name: "Maya Brooks",
    headline: "Confident basketball fundamentals",
    sports: ["Basketball"],
    specialties: ["Shooting form", "Ball handling"],
    coachingStyle: "Encouraging and technical",
    levels: ["Beginner", "Intermediate"],
  },
  {
    id: "coach-2",
    name: "Priya Shah",
    headline: "Run farther with a practical plan",
    sports: ["Running"],
    specialties: ["5K training", "Endurance"],
    coachingStyle: "Patient and structured",
    levels: ["Beginner", "Advanced"],
  },
];

describe("coach discovery", () => {
  it("offers a curated catalog of 25 sports and accepts selections beyond the original three", () => {
    expect(coachSports).toHaveLength(25);
    expect(coachSports).toContain("Tennis");
    expect(coachProfileSchema.safeParse({
      headline: "Technical tennis coaching",
      bio: "Focused individual coaching for athletes who want repeatable progress.",
      sports: ["Tennis"],
      specialties: ["Serve technique"],
      levels: ["Beginner"],
      coachingStyle: "Technical",
      hourlyRateCents: 5000,
      locationLabel: "Central court",
      latitude: 31.5,
      longitude: 74.3,
      trainingFormats: ["IN_PERSON"],
      photoPath: "/coaches/coach-01.jpg",
    }).success).toBe(true);
  });

  it("normalizes URL filters", () => {
    expect(coachSearchSchema.parse({ sport: "Basketball", keyword: "  SHOOTING  " })).toEqual({
      sport: "Basketball",
      keyword: "SHOOTING",
    });
  });

  it("rejects an inverted price range", () => {
    expect(coachSearchSchema.safeParse({ minPrice: 100, maxPrice: 50 }).success).toBe(false);
  });

  it("filters by exact sport", () => {
    expect(filterCoachSummaries(coaches, { sport: "Running" }).map((coach) => coach.id)).toEqual(["coach-2"]);
  });

  it("grounds AI search intent in real profile fields", () => {
    const matches = filterCoachSummariesByIntent(coaches, {
      sport: "Running",
      level: "Beginner",
      coachingStyle: "patient",
      keywords: ["endurance"],
    });

    expect(matches.map((coach) => coach.id)).toEqual(["coach-2"]);
  });

  it.each([
    ["maya", "coach-1"],
    ["fundamentals", "coach-1"],
    ["shooting", "coach-1"],
    ["TECHNICAL", "coach-1"],
  ])("matches keyword %s case-insensitively", (keyword, expectedId) => {
    expect(filterCoachSummaries(coaches, { keyword }).map((coach) => coach.id)).toEqual([expectedId]);
  });
});
