import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const postgresHarnessPath = new URL("./integration/day2-postgres.ts", import.meta.url);
const captureHarnessPath = new URL("./integration/capture-day2-screens.ts", import.meta.url);
const browserHarnessPath = new URL("./integration/day2-browser.ts", import.meta.url);

describe("Day 2 closeout harness safety", () => {
  it("isolates PostgreSQL fixtures from seeded demo data and concurrent runs", async () => {
    const source = await readFile(postgresHarnessPath, "utf8");

    expect(source).toContain('randomUUID');
    expect(source).toContain('role: "ATHLETE"');
    expect(source).toContain('role: "COACH"');
    expect(source).not.toContain('athlete@coachconnect.demo');
    expect(source).not.toContain('coach@coachconnect.demo');
    expect(source).not.toContain('startsAt: { gte:');
    expect(source).toContain('where: { id: { in: fixtureUserIds } }');
  });

  it("discovers a real profile and validates navigation before capture", async () => {
    const source = await readFile(captureHarnessPath, "utf8");

    expect(source).not.toMatch(/const profilePath = "\/coaches\/[^"]+"/);
    expect(source).toContain('getAttribute("href")');
    expect(source).toContain('response.ok()');
    expect(source).toContain('throw new Error(`Navigation failed');
  });

  it("always closes Chromium when capture fails", async () => {
    const source = await readFile(captureHarnessPath, "utf8");

    expect(source).toMatch(/const browser = await chromium\.launch\(\);[\s\S]*try \{[\s\S]*finally \{[\s\S]*await browser\.close\(\);/);
  });

  it("isolates browser lifecycle fixtures and cleans exact records", async () => {
    const source = await readFile(browserHarnessPath, "utf8");

    expect(source).toContain("randomUUID");
    expect(source).toContain("@example.invalid");
    expect(source).not.toContain("athlete@coachconnect.demo");
    expect(source).not.toContain("coach@coachconnect.demo");
    expect(source).toContain("fixtureUserIds");
    expect(source).toContain("fixtureSlotIds");
    expect(source).toContain('page.locator("[aria-live=\\"polite\\"]")');
    expect(source).toContain("Booking failed before redirect");
    expect(source).toMatch(/\.finally\(async \(\) => \{[\s\S]*browser\?\.close\(\)[\s\S]*id: \{ in: fixtureUserIds \}/);
  });
});
