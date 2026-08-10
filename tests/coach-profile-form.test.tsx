// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoachProfileForm } from "@/src/components/coach-profile-form";

vi.mock("@/src/features/coaches/actions", () => ({
  completeCoachProfileAction: vi.fn(),
}));

afterEach(cleanup);

describe("CoachProfileForm", () => {
  it("collects the required minimal profile fields", () => {
    render(<CoachProfileForm />);

    expect(screen.getByRole("heading", { name: "Complete your coach profile" })).toBeTruthy();
    expect(screen.getByLabelText("Headline")).toBeTruthy();
    expect(screen.getByLabelText("Bio")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Sports" })).toBeTruthy();
    expect(screen.getByLabelText("Choose a sport")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Levels" })).toBeTruthy();
    expect(screen.getByLabelText("Specialties")).toBeTruthy();
    expect(screen.getByLabelText("Hourly rate in dollars")).toBeTruthy();
    expect((screen.getByLabelText(/Profile photo/) as HTMLInputElement).type).toBe("file");
    expect(screen.getByRole("button", { name: "Save profile" })).toBeTruthy();
  });

  it("adds a sport from the curated dropdown", () => {
    render(<CoachProfileForm />);
    fireEvent.change(screen.getByLabelText("Choose a sport"), { target: { value: "Tennis" } });
    fireEvent.click(screen.getByRole("button", { name: "Add sport" }));
    expect(screen.getByRole("button", { name: "Remove Tennis" })).toBeTruthy();
    expect((document.querySelector('input[name="sports"]') as HTMLInputElement).value).toBe("Tennis");
  });

  it("prefills an existing coach profile for editing", () => {
    render(<CoachProfileForm profile={{
      headline: "Patient basketball development coach",
      bio: "I build repeatable fundamentals through focused individual sessions.",
      sports: ["Basketball"],
      specialties: ["Shooting form", "Ball handling"],
      levels: ["Beginner", "Intermediate"],
      coachingStyle: "Patient and technical",
      hourlyRateCents: 7500,
      locationLabel: "Central Austin",
      photoPath: "/coaches/coach-03.jpg",
    }} />);

    expect(screen.getByRole("heading", { name: "Edit your coach profile" })).toBeTruthy();
    expect((screen.getByLabelText("Headline") as HTMLInputElement).value).toBe("Patient basketball development coach");
    expect(screen.getByRole("button", { name: "Remove Basketball" })).toBeTruthy();
    expect((screen.getByLabelText("Intermediate") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("Specialties") as HTMLInputElement).value).toBe("Shooting form, Ball handling");
    expect((screen.getByLabelText("Hourly rate in dollars") as HTMLInputElement).value).toBe("75");
    expect(screen.getByRole("button", { name: "Update profile" })).toBeTruthy();
  });
});
