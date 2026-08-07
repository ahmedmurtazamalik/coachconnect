// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ReviewAthleteLink } from "@/src/features/athletes/components";

afterEach(cleanup);

describe("coach review author identity", () => {
  it("links the athlete name to their public profile", () => {
    render(<ReviewAthleteLink athleteId="athlete-1" athleteName="Alex Morgan" available photoPath={null} />);

    const link = screen.getByRole("link", { name: /Alex Morgan/ });
    expect(link.getAttribute("href")).toBe("/athletes/athlete-1");
  });

  it("does not expose a profile-deleted athlete's identity", () => {
    render(<ReviewAthleteLink athleteId="athlete-1" athleteName="Alex Morgan" available={false} photoPath={null} />);
    expect(screen.queryByText(/Alex Morgan/)).toBeNull();
    expect(screen.getByText("Athlete profile no longer available")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
