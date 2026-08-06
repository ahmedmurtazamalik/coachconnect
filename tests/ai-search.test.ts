import { describe, expect, it } from "vitest";
import { intentToCoachSearchParams, parseCoachSearchIntentParams } from "@/src/features/ai/search";

describe("AI coach search routing", () => {
  it("encodes only validated filter fields and never coach records", () => {
    expect(intentToCoachSearchParams({
      sport: "Running",
      level: "Beginner",
      coachingStyle: "patient",
      keywords: ["5K", "endurance"],
    }).toString()).toBe("mode=ai&sport=Running&level=Beginner&style=patient&keywords=5K&keywords=endurance");
  });

  it("round-trips comma-containing keywords without splitting them", () => {
    const params = intentToCoachSearchParams({ keywords: ["strength,conditioning"] });

    expect(parseCoachSearchIntentParams({ keywords: params.getAll("keywords") })).toEqual({
      keywords: ["strength,conditioning"],
    });
  });
});
