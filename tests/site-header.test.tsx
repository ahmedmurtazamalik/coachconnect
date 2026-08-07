// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/src/components/site-header";

const { signOutMock } = vi.hoisted(() => ({ signOutMock: vi.fn() }));

vi.mock("next-auth/react", () => ({ signOut: signOutMock }));
afterEach(cleanup);

describe("SiteHeader", () => {
  it("lets an authenticated user sign out and return home", () => {
    render(<SiteHeader user={{ name: "Alex Morgan", role: "ATHLETE" }} />);

    expect(screen.getByText("Alex Morgan")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    expect(signOutMock).toHaveBeenCalledWith({ callbackUrl: "/" });
  });

  it("provides equivalent primary navigation on mobile", () => {
    render(<SiteHeader />);
    const accountNavigation = screen.getByRole("navigation", { name: "Account" });
    const topSignIn = within(accountNavigation).getByRole("link", { name: "Sign in" });
    expect(topSignIn.classList.contains("hidden")).toBe(true);
    expect(topSignIn.classList.contains("inline-flex")).toBe(false);
    const mobileNavigation = screen.getByRole("navigation", { name: "Mobile navigation" });
    expect(mobileNavigation.querySelector('a[href="/coaches"]')).toBeTruthy();
    expect(mobileNavigation.querySelector('a[href="/#how-it-works"]')).toBeTruthy();
    expect(mobileNavigation.querySelector('a[href="/#why-coachconnect"]')).toBeTruthy();
  });
});
