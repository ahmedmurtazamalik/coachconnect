// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LocationPicker } from "@/src/components/location-map";

afterEach(cleanup);

describe("LocationPicker", () => {
  it("does not silently submit fallback coordinates when Google Maps is unavailable", () => {
    render(<LocationPicker />);
    expect(screen.getByText(/Google Maps is unavailable/)).toBeTruthy();
    expect(document.querySelector('input[name="latitude"]')).toBeNull();
    expect(document.querySelector('input[name="longitude"]')).toBeNull();
  });

  it("preserves an existing verified selection without inventing another point", () => {
    render(<LocationPicker latitude={31.52} longitude={74.36} />);
    expect((document.querySelector('input[name="latitude"]') as HTMLInputElement).value).toBe("31.52");
    expect((document.querySelector('input[name="longitude"]') as HTMLInputElement).value).toBe("74.36");
  });
});
