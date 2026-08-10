// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/src/features/bookings/actions", () => ({
  cancelBookingAction: vi.fn(),
  cancelByCoachAction: vi.fn(),
  completeBookingAction: vi.fn(),
  reserveBookingAction: vi.fn(),
  respondToBookingAction: vi.fn(),
}));
vi.mock("@/src/features/reviews/actions", () => ({ createReviewAction: vi.fn() }));
vi.mock("@/src/features/training-plans/actions", () => ({ generateTrainingPlanAction: vi.fn() }));

import { BookingCard, SlotPicker } from "@/src/features/bookings/components";

afterEach(cleanup);

describe("booking request billing step", () => {
  it("requires the local billing form to be saved before showing request controls", () => {
    render(<SlotPicker slots={[{ id: "slot-1", startsAt: new Date("2030-01-02T10:00:00Z"), endsAt: new Date("2030-01-02T11:00:00Z") }]} />);

    expect(screen.queryByText(/mock billing/i)).toBeNull();
    expect(screen.queryByText(/demo only/i)).toBeNull();
    expect(screen.getByRole("heading", { name: "Billing details" })).toBeTruthy();
    const expiry = screen.getByLabelText("Expiry");
    const cvc = screen.getByLabelText("CVC");
    expect(expiry.className).toContain("min-w-0");
    expect(cvc.className).toContain("min-w-0");
    expect(expiry.parentElement?.parentElement?.className).toContain("grid-cols-1");
    expect(screen.queryByRole("button", { name: "Request booking" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Name on card"), { target: { value: "Demo Athlete" } });
    fireEvent.change(screen.getByLabelText("Card number"), { target: { value: "4242 4242 4242 4242" } });
    fireEvent.change(screen.getByLabelText("Expiry"), { target: { value: "12/30" } });
    fireEvent.change(screen.getByLabelText("CVC"), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: "Save billing details" }));

    expect(screen.getByText("Billing details validated for this request.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Request booking" })).toBeTruthy();
  });
});

describe("coach booking athlete links", () => {
  it("links a requesting athlete's available public profile", () => {
    render(<BookingCard booking={{
      id: "booking-1", status: "REQUESTED", goal: "Improve serving",
      startsAt: new Date("2030-01-02T10:00:00Z"), endsAt: new Date("2030-01-02T11:00:00Z"),
      otherPartyName: "Alex Morgan", coachId: "coach-1", athleteId: "athlete-1", athleteExists: true,
      review: null, trainingPlan: null,
    }} role="COACH" />);
    expect(screen.getByRole("link", { name: "Athlete profile" }).getAttribute("href")).toBe("/athletes/athlete-1");
  });

  it("lets a coach mark an accepted future session completed", () => {
    render(<BookingCard booking={{
      id: "booking-3", status: "CONFIRMED", goal: null,
      startsAt: new Date("2030-01-02T10:00:00Z"), endsAt: new Date("2030-01-02T11:00:00Z"),
      otherPartyName: "Alex Morgan", coachId: "coach-1", athleteId: "athlete-1", athleteExists: true,
      review: null, trainingPlan: null,
    }} role="COACH" />);
    expect(screen.getByRole("button", { name: "Mark completed" })).toBeTruthy();
  });

  it("does not link a deleted or incomplete athlete profile", () => {
    render(<BookingCard booking={{
      id: "booking-2", status: "REQUESTED", goal: null,
      startsAt: new Date("2030-01-02T10:00:00Z"), endsAt: new Date("2030-01-02T11:00:00Z"),
      otherPartyName: "Unavailable athlete", coachId: "coach-1", athleteId: "athlete-2", athleteExists: false,
      review: null, trainingPlan: null,
    }} role="COACH" />);
    expect(screen.queryByRole("link", { name: "Athlete profile" })).toBeNull();
  });
});
