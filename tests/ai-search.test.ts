import { describe, expect, it } from "vitest";
import { intentToCoachSearchParams } from "@/src/features/ai/search";

describe("AI coach search routing", () => {
  it("encodes only validated filter fields and never coach records", () => {
    expect(intentToCoachSearchParams({
      sport: "Running",
      level: "Beginner",
      coachingStyle: "patient",
      keywords: ["5K", "endurance"],
    }).toString()).toBe("mode=ai&sport=Running&level=Beginner&style=patient&keywords=5K%2Cendurance");
  });
});
