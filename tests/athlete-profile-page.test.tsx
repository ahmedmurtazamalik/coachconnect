// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AthleteProfilePage from "@/app/athletes/[athleteId]/page";

vi.mock("@/src/features/auth/header", () => ({ getSiteHeaderUser: vi.fn().mockResolvedValue({ name: "Alex Morgan", role: "ATHLETE" }) }));

vi.mock("@/src/features/athletes/queries", () => ({
  getPublicAthleteProfile: vi.fn().mockResolvedValue({
    id: "athlete-1",
    name: "Alex Morgan",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    photoPath: null,
    profile: {
      bio: "I am building consistent running habits and preparing for my first organized race.",
      sports: ["Running"],
      experienceLevel: "Beginner",
      locationLabel: "Central Austin",
      goals: "Build endurance and improve pacing without overtraining.",
    },
    reviews: [{ id: "review-1", rating: 5, comment: "Clear and focused.", createdAt: new Date("2026-02-01T00:00:00.000Z"), sessionAt: new Date("2026-01-30T10:00:00.000Z"), coachId: "coach-1", coachName: "Jordan Lee", coachAvailable: false }],
  }),
}));

vi.mock("next/navigation", () => ({ notFound: vi.fn() }));

afterEach(cleanup);

describe("public athlete profile", () => {
  it("shows public training context and reviews without private booking data", async () => {
    render(await AthleteProfilePage({ params: Promise.resolve({ athleteId: "athlete-1" }) }));

    expect(screen.getByRole("heading", { name: "Alex Morgan" })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Dashboard" }).some((link) => link.getAttribute("href") === "/dashboard")).toBe(true);
    expect(screen.getByRole("heading", { name: "Training goals" })).toBeTruthy();
    expect(screen.getByText("Build endurance and improve pacing without overtraining.")).toBeTruthy();
    expect(screen.queryByText("Jordan Lee")).toBeNull();
    expect(screen.getByText(/Coach profile no longer available/)).toBeTruthy();
    expect(screen.queryByText(/email/i)).toBeNull();
  });
});
