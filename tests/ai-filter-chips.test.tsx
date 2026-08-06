// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/src/features/ai/actions", () => ({ naturalLanguageCoachSearchAction: vi.fn() }));

import { AiFilterChips } from "@/src/features/ai/components";

describe("AI filter chips", () => {
  it("renders independently removable filters while preserving the others", () => {
    render(<AiFilterChips intent={{
      sport: "Running",
      level: "Beginner",
      coachingStyle: "patient",
      keywords: ["5K", "endurance"],
    }} />);

    expect(screen.getByRole("link", { name: "Remove sport filter Running" }).getAttribute("href"))
      .toContain("level=Beginner");
    expect(screen.getByRole("link", { name: "Remove keyword filter 5K" }).getAttribute("href"))
      .toContain("keywords=endurance");
    expect(screen.getAllByRole("link")).toHaveLength(5);
  });
});
