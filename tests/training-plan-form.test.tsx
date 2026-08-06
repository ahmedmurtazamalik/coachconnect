// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/src/features/bookings/actions", () => ({
  cancelBookingAction: vi.fn(),
  completeBookingAction: vi.fn(),
  reserveBookingAction: vi.fn(),
}));
vi.mock("@/src/features/reviews/actions", () => ({ createReviewAction: vi.fn() }));
vi.mock("@/src/features/training-plans/actions", () => ({ generateTrainingPlanAction: vi.fn() }));

import { BookingCard } from "@/src/features/bookings/components";
import { TrainingPlanView } from "@/src/features/training-plans/components";

afterEach(cleanup);

describe("athlete training plan controls", () => {
  it("offers generation for a booking without a plan", () => {
    render(<BookingCard
      booking={{
        id: "booking-1",
        status: "CONFIRMED",
        goal: "Improve footwork",
        startsAt: new Date("2030-01-01T10:00:00.000Z"),
        endsAt: new Date("2030-01-01T11:00:00.000Z"),
        otherPartyName: "Maya Brooks",
        coachId: "coach-1",
        review: null,
        trainingPlan: null,
      }}
      role="ATHLETE"
    />);

    expect(screen.getByRole("heading", { name: "Create your training plan" })).toBeTruthy();
    expect(screen.getByLabelText("Training goal")).toHaveProperty("value", "Improve footwork");
    expect(screen.getByLabelText("Training goal")).toHaveProperty("minLength", 10);
    expect(screen.getByRole("button", { name: "Generate plan" })).toBeTruthy();
  });

  it("offers regeneration alongside an athlete's saved plan", () => {
    render(<BookingCard
      booking={{
        id: "booking-2",
        status: "COMPLETED",
        goal: "Improve footwork",
        startsAt: new Date("2030-01-01T10:00:00.000Z"),
        endsAt: new Date("2030-01-01T11:00:00.000Z"),
        otherPartyName: "Maya Brooks",
        coachId: "coach-1",
        review: { rating: 5, comment: null },
        trainingPlan: {
          goal: "Improve footwork",
          plan: {
            title: "Two-week progression",
            summary: "Build control before speed.",
            weeks: [1, 2].map((week) => ({
              week,
              focus: `Focus ${week}`,
              sessions: [{ name: "Practice", durationMinutes: 30, activities: ["Drill"] }],
            })),
          },
        },
      }}
      role="ATHLETE"
    />);

    expect(screen.getByRole("heading", { name: "Two-week progression" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Regenerate plan" })).toBeTruthy();
  });

  it("renders the required non-medical disclaimer for a saved plan", () => {
    render(<TrainingPlanView goal="Improve footwork" plan={{
      title: "Two-week progression",
      summary: "Build control before speed.",
      weeks: [1, 2].map((week) => ({
        week,
        focus: `Focus ${week}`,
        sessions: [{ name: "Practice", durationMinutes: 30, activities: ["Drill"] }],
      })),
    }} />);

    expect(screen.getByText("General training guidance only; not medical advice.")).toBeTruthy();
  });
});
