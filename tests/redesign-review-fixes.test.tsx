// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const formStatus = vi.hoisted(() => ({ pending: false }));

vi.mock("react-dom", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-dom")>()),
  useFormStatus: () => formStatus,
}));

import { PendingSubmitButton } from "@/src/components/pending-submit-button";
import { CoachCard } from "@/src/features/coaches/components";

afterEach(() => {
  cleanup();
  formStatus.pending = false;
});

describe("redesign review fixes", () => {
  it("disables pending form submissions and swaps to the pending label", () => {
    formStatus.pending = true;
    render(
      <form>
        <PendingSubmitButton
          className="min-h-[44px]"
          idleLabel="Remove"
          pendingLabel="Removing…"
        />
      </form>,
    );

    const button = screen.getByRole("button", { name: "Removing…" });
    expect(button).toHaveProperty("disabled", true);
    expect(button.className).toContain("min-h-[44px]");
  });

  it("allows long coach locations to wrap without crowding the price", () => {
    const locationLabel = "A".repeat(100);
    render(
      <CoachCard
        coach={{
          id: "coach-1",
          name: "Jordan Lee",
          headline: "Focused coaching",
          hourlyRateCents: 7500,
          locationLabel,
          sports: ["Running"],
          specialties: [],
          levels: [],
          coachingStyle: "Supportive",
          photoPath: "/coach.jpg",
          rating: null,
          reviewCount: 0,
        }}
      />,
    );

    const location = screen.getByText(`📍 ${locationLabel}`);
    expect(location.className).toContain("break-words");
    expect(location.className).toContain("min-w-0");
    const price = screen.getByText((_, element) => element?.tagName === "SPAN" && element.textContent?.includes("/session") === true);
    expect(price.className).toContain("shrink-0");
  });
});
