// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/dashboard/page";

const {
  getAthleteProfileForEditingMock,
  getCoachProfileForEditingMock,
  hasCoachProfileMock,
  listAthleteBookingsMock,
  listCoachAvailabilityMock,
  listCoachBookingsMock,
  requireUserMock,
} = vi.hoisted(() => ({
  getAthleteProfileForEditingMock: vi.fn(),
  getCoachProfileForEditingMock: vi.fn(),
  hasCoachProfileMock: vi.fn(),
  listAthleteBookingsMock: vi.fn(),
  listCoachAvailabilityMock: vi.fn(),
  listCoachBookingsMock: vi.fn(),
  requireUserMock: vi.fn(),
}));

vi.mock("@/src/features/auth/guards", () => ({ requireUser: requireUserMock }));
vi.mock("@/src/features/athletes/queries", () => ({ getAthleteProfileForEditing: getAthleteProfileForEditingMock }));
vi.mock("@/src/features/coaches/queries", () => ({
  getCoachProfileForEditing: getCoachProfileForEditingMock,
  hasCoachProfile: hasCoachProfileMock,
}));
vi.mock("@/src/features/availability/queries", () => ({ listCoachAvailability: listCoachAvailabilityMock }));
vi.mock("@/src/features/bookings/queries", () => ({
  listAthleteBookings: listAthleteBookingsMock,
  listCoachBookings: listCoachBookingsMock,
}));
vi.mock("@/src/features/bookings/components", () => ({ BookingCard: () => <div>booking card</div> }));
vi.mock("@/src/components/site-header", () => ({ SiteHeader: () => <div>account header</div> }));
vi.mock("@/src/components/coach-profile-form", () => ({ CoachProfileForm: () => <div>profile completion form</div> }));
vi.mock("@/src/features/athletes/components", () => ({ AthleteProfileForm: () => <div>athlete profile form</div> }));

afterEach(cleanup);

describe("dashboard routing", () => {
  it("invites an athlete with no bookings to find a coach", async () => {
    requireUserMock.mockResolvedValue({ id: "athlete-1", name: "New Athlete", role: "ATHLETE" });
    listAthleteBookingsMock.mockResolvedValue([]);
    getAthleteProfileForEditingMock.mockResolvedValue({ bio: "Completed athlete profile", latitude: 31.5, longitude: 74.3 });

    render(await DashboardPage());

    expect(screen.getByRole("link", { name: "Find a coach" }).getAttribute("href")).toBe("/coaches");
    expect(getAthleteProfileForEditingMock).toHaveBeenCalledWith("athlete-1");
    expect(screen.getByText("Edit athlete profile")).toBeTruthy();
  });

  it("invites an athlete with an existing booking to find another coach", async () => {
    requireUserMock.mockResolvedValue({ id: "athlete-2", name: "Returning Athlete", role: "ATHLETE" });
    listAthleteBookingsMock.mockResolvedValue([{ id: "booking-1" }]);
    getAthleteProfileForEditingMock.mockResolvedValue({ bio: "Completed athlete profile", latitude: 31.5, longitude: 74.3 });

    render(await DashboardPage());

    expect(screen.getByRole("link", { name: "Find another coach" }).getAttribute("href")).toBe("/coaches");
  });

  it("shows profile completion to a coach without a profile", async () => {
    requireUserMock.mockResolvedValue({ id: "coach-1", name: "New Coach", role: "COACH" });
    hasCoachProfileMock.mockResolvedValue(false);

    render(await DashboardPage());

    expect(hasCoachProfileMock).toHaveBeenCalledWith("coach-1");
    expect(screen.getByText("profile completion form")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Delete account" })).toBeTruthy();
  });

  it("requires athlete onboarding before showing the normal dashboard", async () => {
    requireUserMock.mockResolvedValue({ id: "athlete-new", name: "New Athlete", role: "ATHLETE" });
    getAthleteProfileForEditingMock.mockResolvedValue(null);

    render(await DashboardPage());

    expect(screen.getByText("Athlete onboarding")).toBeTruthy();
    expect(screen.getByText("athlete profile form")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Delete account" })).toBeTruthy();
    expect(listAthleteBookingsMock).not.toHaveBeenCalled();
  });

  it("requires a missing athlete profile before a dual user can continue", async () => {
    requireUserMock.mockResolvedValue({ id: "dual-1", name: "Dual User", role: "DUAL" });
    getAthleteProfileForEditingMock.mockResolvedValue(null);
    hasCoachProfileMock.mockResolvedValue(true);

    render(await DashboardPage());

    expect(screen.getByText("Athlete onboarding")).toBeTruthy();
    expect(listCoachBookingsMock).not.toHaveBeenCalled();
  });

  it("lets an athlete cancel an unfinished coach-profile setup", async () => {
    requireUserMock.mockResolvedValue({ id: "dual-transition", name: "Alex", role: "DUAL" });
    getAthleteProfileForEditingMock.mockResolvedValue({ bio: "Athlete profile", latitude: 31.5, longitude: 74.3 });
    hasCoachProfileMock.mockResolvedValue(false);

    render(await DashboardPage());

    expect(screen.getByText("Coach onboarding")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancel coach profile setup" })).toBeTruthy();
  });

  it("shows separate athlete and coach booking areas for a dual account", async () => {
    requireUserMock.mockResolvedValue({ id: "dual-1", name: "Dual User", role: "DUAL" });
    hasCoachProfileMock.mockResolvedValue(true);
    getCoachProfileForEditingMock.mockResolvedValue({ headline: "Coach profile" });
    getAthleteProfileForEditingMock.mockResolvedValue({ bio: "Athlete profile", latitude: 31.5, longitude: 74.3 });
    listAthleteBookingsMock.mockResolvedValue([{ id: "athlete-booking" }]);
    listCoachBookingsMock.mockResolvedValue([{ id: "coach-booking" }]);
    listCoachAvailabilityMock.mockResolvedValue([]);

    render(await DashboardPage());

    expect(listAthleteBookingsMock).toHaveBeenCalledWith("dual-1");
    expect(listCoachBookingsMock).toHaveBeenCalledWith("dual-1");
    expect(screen.getByRole("heading", { name: "Your bookings" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Incoming requests and sessions" })).toBeTruthy();
    expect(screen.getAllByText("booking card")).toHaveLength(2);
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
