// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CoachProfileForm } from "@/src/components/coach-profile-form";

vi.mock("@/src/features/coaches/actions", () => ({
  completeCoachProfileAction: vi.fn(),
}));

describe("CoachProfileForm", () => {
  it("collects the required minimal profile fields", () => {
    render(<CoachProfileForm />);

    expect(screen.getByRole("heading", { name: "Complete your coach profile" })).toBeTruthy();
    expect(screen.getByLabelText("Headline")).toBeTruthy();
    expect(screen.getByLabelText("Bio")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Sports" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Levels" })).toBeTruthy();
    expect(screen.getByLabelText("Specialties")).toBeTruthy();
    expect(screen.getByLabelText("Hourly rate in dollars")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save profile" })).toBeTruthy();
  });
});
