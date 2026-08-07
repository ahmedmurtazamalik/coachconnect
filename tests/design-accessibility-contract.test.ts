import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const styles = readFileSync("app/globals.css", "utf8");

describe("design accessibility contract", () => {
  it("uses a dual focus ring that remains visible on light and dark surfaces", () => {
    expect(styles).toMatch(/:focus-visible\s*\{[\s\S]*?outline:\s*3px solid white;/);
    expect(styles).toMatch(/:focus-visible\s*\{[\s\S]*?box-shadow:\s*0 0 0 8px #000 !important;/);
  });
});