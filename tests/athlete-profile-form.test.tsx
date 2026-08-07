// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AthleteProfileForm } from "@/src/features/athletes/components";

vi.mock("@/src/features/athletes/actions", () => ({ completeAthleteProfileAction: vi.fn() }));

afterEach(cleanup);

describe("AthleteProfileForm", () => {
  it("collects public athlete details and an optional uploaded portrait", () => {
    render(<AthleteProfileForm />);

    expect(screen.getByRole("heading", { name: "Create your athlete profile" })).toBeTruthy();
    expect(screen.getByLabelText("About you")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Sports" })).toBeTruthy();
    expect(screen.getByLabelText("Experience level")).toBeTruthy();
    expect(screen.getByLabelText("Location")).toBeTruthy();
    expect(screen.getByLabelText("Training goals")).toBeTruthy();
    expect((screen.getByLabelText(/Profile photo/) as HTMLInputElement).type).toBe("file");
    expect(screen.getByRole("button", { name: "Save athlete profile" })).toBeTruthy();
  });
});
