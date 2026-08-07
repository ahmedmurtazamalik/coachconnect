import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const layout = readFileSync("app/layout.tsx", "utf8");
const styles = readFileSync("app/coachconnect-theme-v2.css", "utf8");

describe("design accessibility contract", () => {
  it("loads the versioned CoachConnect theme stylesheet", () => {
    expect(layout).toContain('import "./coachconnect-theme-v2.css"');
  });

  it("keeps landing surfaces visibly differentiated", () => {
    expect(styles).toMatch(/\.profile-fit-card\s*\{[\s\S]*?background:\s*var\(--ink\);[\s\S]*?color:\s*white;/);
    expect(styles).toMatch(/\.site-footer\s*\{[\s\S]*?background:\s*var\(--ink\);[\s\S]*?color:\s*white;/);
    expect(styles).toMatch(/\.marquee-shell\s*\{[\s\S]*?background:\s*var\(--mint\);/);
  });

  it("smoothly offsets homepage anchors unless reduced motion is requested", () => {
    expect(styles).toMatch(/\.section-anchor\s*\{\s*scroll-margin-top:\s*6\.5rem;\s*\}/);
    expect(styles).toMatch(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{[\s\S]*?scroll-behavior:\s*smooth;/);
  });

  it("uses a dual focus ring that remains visible on light and dark surfaces", () => {
    expect(styles).toMatch(/:focus-visible\s*\{[\s\S]*?outline:\s*3px solid white;/);
    expect(styles).toMatch(/:focus-visible\s*\{[\s\S]*?box-shadow:\s*0 0 0 8px #000 !important;/);
  });
});