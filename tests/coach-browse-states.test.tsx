// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CoachesError from "@/app/coaches/error";
import CoachesLoading from "@/app/coaches/loading";

afterEach(cleanup);

describe("coach browse route states", () => {
  it("announces that coach results are loading", () => {
    render(<CoachesLoading />);
    expect(screen.getByRole("status").textContent).toContain("Loading coaches");
  });

  it("offers a safe retry when coach data cannot load", () => {
    const reset = vi.fn();
    render(<CoachesError error={Object.assign(new Error("database details must stay private"), { digest: "safe-digest" })} reset={reset} />);
    expect(screen.getByRole("heading", { name: "We could not load coaches" })).toBeTruthy();
    expect(screen.queryByText("database details must stay private")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
