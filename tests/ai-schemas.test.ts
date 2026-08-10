import { describe, expect, it, vi } from "vitest";
import { coachSearchIntentSchema, trainingGoalSchema, trainingPlanSchema } from "@/src/features/ai/schemas";
import { GeminiAiClient, parseStructuredJson } from "@/src/features/ai/gemini";

describe("coach search intent schema", () => {
  it("rejects malformed model JSON before validation", () => {
    expect(() => parseStructuredJson("not-json", coachSearchIntentSchema)).toThrow("INVALID_AI_RESPONSE");
  });

  it("parses a validated search intent from a Gemini interaction", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: "completed",
      steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify({ sport: "Running", keywords: ["endurance"] }) }] }],
    }), { status: 200 }));
    const client = new GeminiAiClient({ apiKey: "test-key", model: "test-model", fetcher });

    await expect(client.parseCoachSearch("I need an endurance coach")).resolves.toEqual({
      sport: "Running",
      keywords: ["endurance"],
    });
    expect(fetcher).toHaveBeenCalledOnce();
    const request = JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body));
    expect(request.response_format.schema.properties.sport.enum).toHaveLength(25);
    expect(request.response_format.schema.properties.sport.enum).toContain("Tennis");
  });

  it("rejects unknown coach-search enum values", () => {
    expect(coachSearchIntentSchema.safeParse({ sport: "Quidditch", keywords: [] }).success).toBe(false);
  });

  it("accepts bounded filters for real coach queries", () => {
    expect(coachSearchIntentSchema.parse({
      sport: "Basketball",
      level: "Beginner",
      coachingStyle: "patient",
      keywords: ["fundamentals", "footwork"],
    })).toEqual({
      sport: "Basketball",
      level: "Beginner",
      coachingStyle: "patient",
      keywords: ["fundamentals", "footwork"],
    });
  });
});

describe("training goal schema", () => {
  it("requires a goal between 10 and 300 characters", () => {
    expect(trainingGoalSchema.safeParse("short").success).toBe(false);
    expect(trainingGoalSchema.safeParse("Build speed").success).toBe(true);
  });
});

describe("training plan schema", () => {
  it("parses a validated training plan from a Gemini interaction", async () => {
    const generatedPlan = {
      title: "Two-week progression",
      summary: "Build control before adding speed.",
      weeks: [1, 2].map((week) => ({
        week,
        focus: `Focus ${week}`,
        sessions: [{ name: "Practice", durationMinutes: 40, activities: ["Warm-up", "Drill"] }],
      })),
    };
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: "completed",
      steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify(generatedPlan) }] }],
    }), { status: 200 }));
    const client = new GeminiAiClient({ apiKey: "test-key", model: "test-model", fetcher });

    await expect(client.generateTrainingPlan("Improve control")).resolves.toEqual(generatedPlan);
  });

  it("rejects malformed Gemini training-plan output", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: "completed",
      steps: [{ type: "model_output", content: [{ type: "text", text: "not-json" }] }],
    }), { status: 200 }));
    const client = new GeminiAiClient({ apiKey: "test-key", model: "test-model", fetcher });

    await expect(client.generateTrainingPlan("Improve control")).rejects.toThrow("INVALID_AI_RESPONSE");
  });

  it("accepts a structured multi-week plan", () => {
    expect(trainingPlanSchema.parse({
      title: "Basketball fundamentals",
      summary: "A short progression for repeatable movement.",
      weeks: [
        {
          week: 1,
          focus: "Footwork",
          sessions: [{
            name: "Balance and pivots",
            durationMinutes: 45,
            activities: ["Jump stops", "Front pivots"],
          }],
        },
        {
          week: 2,
          focus: "Ball control",
          sessions: [{
            name: "Control under movement",
            durationMinutes: 50,
            activities: ["Change of pace", "Retreat dribble"],
          }],
        },
      ],
    }).weeks).toHaveLength(2);
  });

  it("rejects duplicate or non-consecutive week numbers", () => {
    const plan = {
      title: "Broken progression",
      summary: "The week sequence is invalid.",
      weeks: [1, 1].map((week) => ({
        week,
        focus: "Foundation",
        sessions: [{ name: "Practice", durationMinutes: 30, activities: ["Drill"] }],
      })),
    };

    expect(trainingPlanSchema.safeParse(plan).success).toBe(false);
  });

  it("rejects more than three sessions in a week", () => {
    const sessions = Array.from({ length: 4 }, (_, index) => ({
      name: `Practice ${index + 1}`,
      durationMinutes: 30,
      activities: ["Drill"],
    }));
    const plan = {
      title: "Too many sessions",
      summary: "This exceeds the per-week session limit.",
      weeks: [
        { week: 1, focus: "Foundation", sessions },
        { week: 2, focus: "Progression", sessions: sessions.slice(0, 1) },
      ],
    };

    expect(trainingPlanSchema.safeParse(plan).success).toBe(false);
  });

  it("rejects plans longer than four weeks", () => {
    const plan = {
      title: "Too long",
      summary: "This exceeds the MVP output limit.",
      weeks: Array.from({ length: 5 }, (_, index) => ({
        week: index + 1,
        focus: `Focus ${index + 1}`,
        sessions: [{ name: "Practice", durationMinutes: 30, activities: ["Drill"] }],
      })),
    };

    expect(trainingPlanSchema.safeParse(plan).success).toBe(false);
  });
});
