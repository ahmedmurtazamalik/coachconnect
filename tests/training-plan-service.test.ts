import { describe, expect, it, vi } from "vitest";
import { generateBookingTrainingPlan } from "@/src/features/training-plans/service";

const plan = {
  title: "Two-week progression",
  summary: "Build control before adding speed.",
  weeks: [1, 2].map((week) => ({
    week,
    focus: `Focus ${week}`,
    sessions: [{ name: "Practice", durationMinutes: 40, activities: ["Warm-up", "Drill"] }],
  })),
};

describe("generateBookingTrainingPlan", () => {
  it("persists a validated plan for the athlete's booking", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({ id: "booking-1", athleteId: "athlete-1", trainingPlan: null }),
      save: vi.fn().mockResolvedValue({ id: "plan-1" }),
    };
    const ai = {
      parseCoachSearch: vi.fn(),
      generateTrainingPlan: vi.fn().mockResolvedValue(plan),
    };

    await expect(generateBookingTrainingPlan(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", goal: "Improve ball control" },
      repository,
      ai,
    )).resolves.toEqual({ id: "plan-1" });

    expect(repository.save).toHaveBeenCalledWith({ bookingId: "booking-1", goal: "Improve ball control", plan });
  });

  it("rejects malformed AI output before persistence", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({ id: "booking-1", athleteId: "athlete-1", trainingPlan: null }),
      save: vi.fn(),
    };
    const ai = {
      parseCoachSearch: vi.fn(),
      generateTrainingPlan: vi.fn().mockResolvedValue({ title: "Unsafe incomplete plan" }),
    };

    await expect(generateBookingTrainingPlan(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", goal: "Improve ball control" },
      repository,
      ai,
    )).rejects.toThrow("INVALID_AI_RESPONSE");

    expect(repository.save).not.toHaveBeenCalled();
  });

  it("rejects another athlete's booking before calling AI", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({ id: "booking-1", athleteId: "athlete-2", trainingPlan: null }),
      save: vi.fn(),
    };
    const ai = { parseCoachSearch: vi.fn(), generateTrainingPlan: vi.fn() };

    await expect(generateBookingTrainingPlan(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", goal: "Improve control" },
      repository,
      ai,
    )).rejects.toThrow("NOT_GENERATABLE");

    expect(ai.generateTrainingPlan).not.toHaveBeenCalled();
  });

  it("replaces an existing plan after rechecking booking ownership", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({
        id: "booking-1",
        athleteId: "athlete-1",
        trainingPlan: { id: "plan-1" },
      }),
      save: vi.fn().mockResolvedValue({ id: "plan-1" }),
    };
    const ai = { parseCoachSearch: vi.fn(), generateTrainingPlan: vi.fn().mockResolvedValue(plan) };

    await expect(generateBookingTrainingPlan(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", goal: "Improve control" },
      repository,
      ai,
    )).resolves.toEqual({ id: "plan-1" });

    expect(ai.generateTrainingPlan).toHaveBeenCalledWith("Improve control");
    expect(repository.save).toHaveBeenCalledOnce();
  });

  it("rejects coach generation attempts before calling AI", async () => {
    const repository = { findBooking: vi.fn(), save: vi.fn() };
    const ai = { parseCoachSearch: vi.fn(), generateTrainingPlan: vi.fn() };

    await expect(generateBookingTrainingPlan(
      { id: "coach-1", role: "COACH" },
      { bookingId: "booking-1", goal: "Improve control" },
      repository,
      ai,
    )).rejects.toThrow("FORBIDDEN");

    expect(ai.generateTrainingPlan).not.toHaveBeenCalled();
  });
});
