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

import { SlotPicker } from "@/src/features/bookings/components";

afterEach(cleanup);

describe("booking request billing step", () => {
  it("requires the local billing form to be saved before showing request controls", () => {
    render(<SlotPicker slots={[{ id: "slot-1", startsAt: new Date("2030-01-02T10:00:00Z"), endsAt: new Date("2030-01-02T11:00:00Z") }]} />);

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
