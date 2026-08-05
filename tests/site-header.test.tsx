// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/src/components/site-header";

const { signOutMock } = vi.hoisted(() => ({ signOutMock: vi.fn() }));

vi.mock("next-auth/react", () => ({ signOut: signOutMock }));

describe("SiteHeader", () => {
  it("lets an authenticated user sign out and return home", () => {
    render(<SiteHeader user={{ name: "Alex Morgan", role: "ATHLETE" }} />);

    expect(screen.getByText("Alex Morgan")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    expect(signOutMock).toHaveBeenCalledWith({ callbackUrl: "/" });
  });
});
