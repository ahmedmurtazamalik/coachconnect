// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";

vi.mock("@/src/features/auth/header", () => ({ getSiteHeaderUser: vi.fn().mockResolvedValue({ name: "Alex Morgan", role: "ATHLETE" }) }));

vi.mock("@/src/features/coaches/queries", () => ({
  listCoachSummaries: vi.fn().mockResolvedValue([{
    id: "coach-1",
    name: "Amina Yusuf",
    headline: "Build game-ready confidence",
    hourlyRateCents: 5000,
    locationLabel: "Manchester",
    sports: ["Basketball"],
    specialties: ["Shooting"],
    levels: ["Beginner"],
    coachingStyle: "Encouraging",
    photoPath: "/coaches/coach-01.jpg",
    rating: 5,
    reviewCount: 2,
  }]),
}));

afterEach(cleanup);

describe("CoachConnect landing page", () => {
  it("provides complete navigation, product explanation, and footer structure", async () => {
    render(await HomePage());

    expect(screen.getByRole("banner")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Dashboard" }).some((link) => link.getAttribute("href") === "/dashboard")).toBe(true);
    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /Browse coaches/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /How it works/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "How CoachConnect works" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Coaching built around your goal" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Popular sports, real coaching" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Basketball coaching" }).getAttribute("src")).toContain("sports%2Fbasketball.jpg");
    expect(screen.getAllByRole("img", { name: /coaching$/ })).toHaveLength(6);
    expect(screen.getByRole("heading", { name: "Ready to train with direction?" })).toBeTruthy();
    expect(screen.getByRole("contentinfo")).toBeTruthy();
    expect(screen.getByRole("link", { name: "View Amina Yusuf's profile" }).getAttribute("href")).toBe("/coaches/coach-1");
    const specialties = screen.getByLabelText("CoachConnect specialties");
    expect(specialties.querySelector('span.contents[aria-hidden="true"]')?.textContent).toContain("Basketball");
  });
});
