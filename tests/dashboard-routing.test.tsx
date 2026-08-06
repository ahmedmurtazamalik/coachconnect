// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/dashboard/page";

const {
  getCoachProfileForEditingMock,
  hasCoachProfileMock,
  listCoachAvailabilityMock,
  listCoachBookingsMock,
  requireUserMock,
} = vi.hoisted(() => ({
  getCoachProfileForEditingMock: vi.fn(),
  hasCoachProfileMock: vi.fn(),
  listCoachAvailabilityMock: vi.fn(),
  listCoachBookingsMock: vi.fn(),
  requireUserMock: vi.fn(),
}));

vi.mock("@/src/features/auth/guards", () => ({ requireUser: requireUserMock }));
vi.mock("@/src/features/coaches/queries", () => ({
  getCoachProfileForEditing: getCoachProfileForEditingMock,
  hasCoachProfile: hasCoachProfileMock,
}));
vi.mock("@/src/features/availability/queries", () => ({ listCoachAvailability: listCoachAvailabilityMock }));
vi.mock("@/src/features/bookings/queries", () => ({
  listAthleteBookings: vi.fn(),
  listCoachBookings: listCoachBookingsMock,
}));
vi.mock("@/src/components/site-header", () => ({ SiteHeader: () => <div>account header</div> }));
vi.mock("@/src/components/coach-profile-form", () => ({ CoachProfileForm: () => <div>profile completion form</div> }));

describe("dashboard routing", () => {
  it("shows profile completion to a coach without a profile", async () => {
    requireUserMock.mockResolvedValue({ id: "coach-1", name: "New Coach", role: "COACH" });
    hasCoachProfileMock.mockResolvedValue(false);

    render(await DashboardPage());

    expect(hasCoachProfileMock).toHaveBeenCalledWith("coach-1");
    expect(screen.getByText("profile completion form")).toBeTruthy();
  });

  it("loads editable profile data with the authenticated coach ID", async () => {
    requireUserMock.mockResolvedValue({ id: "coach-session-id", name: "Existing Coach", role: "COACH" });
    hasCoachProfileMock.mockResolvedValue(true);
    listCoachBookingsMock.mockResolvedValue([]);
    listCoachAvailabilityMock.mockResolvedValue([]);
    getCoachProfileForEditingMock.mockResolvedValue({ headline: "Existing profile" });

    render(await DashboardPage());

    expect(getCoachProfileForEditingMock).toHaveBeenCalledWith("coach-session-id");
    expect(screen.getByText("Edit public profile")).toBeTruthy();
  });
});
