// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ReviewAthleteLink } from "@/src/features/athletes/components";

afterEach(cleanup);

describe("coach review author identity", () => {
  it("links the athlete name to their public profile", () => {
    render(<ReviewAthleteLink athleteId="athlete-1" athleteName="Alex Morgan" photoPath={null} />);

    const link = screen.getByRole("link", { name: /Alex Morgan/ });
    expect(link.getAttribute("href")).toBe("/athletes/athlete-1");
  });
});
