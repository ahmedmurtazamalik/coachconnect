// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/src/features/bookings/actions", () => ({
  cancelBookingAction: vi.fn(),
  completeBookingAction: vi.fn(),
  reserveBookingAction: vi.fn(),
}));
vi.mock("@/src/features/reviews/actions", () => ({
  createReviewAction: vi.fn(),
}));

import { BookingCard } from "@/src/features/bookings/components";

describe("athlete review controls", () => {
  it("offers one review form for a completed unreviewed booking", () => {
    render(<BookingCard
      booking={{
        id: "booking-1",
        status: "COMPLETED",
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

    expect(screen.getByRole("heading", { name: "Review this session" })).toBeTruthy();
    expect(screen.getByLabelText("Rating")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Submit review" })).toBeTruthy();
  });
});
