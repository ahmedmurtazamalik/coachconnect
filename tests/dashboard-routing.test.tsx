// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/dashboard/page";

const { requireUserMock, hasCoachProfileMock } = vi.hoisted(() => ({
  requireUserMock: vi.fn(),
  hasCoachProfileMock: vi.fn(),
}));

vi.mock("@/src/features/auth/guards", () => ({ requireUser: requireUserMock }));
vi.mock("@/src/features/coaches/queries", () => ({ hasCoachProfile: hasCoachProfileMock }));
vi.mock("@/src/components/site-header", () => ({ SiteHeader: () => <div>account header</div> }));
vi.mock("@/src/components/coach-profile-form", () => ({ CoachProfileForm: () => <div>profile completion form</div> }));

describe("dashboard routing", () => {
  it("shows profile completion to a coach without a profile", async () => {
    requireUserMock.mockResolvedValue({ id: "coach-1", name: "New Coach", role: "COACH" });
    hasCoachProfileMock.mockResolvedValue(false);

    render(await DashboardPage());

    expect(hasCoachProfileMock).toHaveBeenCalledWith("coach-1");
    expect(screen.getByText("profile completion form")).toBeTruthy();
  });
});
