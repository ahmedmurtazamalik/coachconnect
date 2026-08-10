import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { compare } from "bcryptjs";
import { DEMO_COACHES, DEMO_PASSWORD_HASH, DEMO_USERS, buildDemoSlots } from "@/prisma/seed-data";

describe("demo seed data", () => {
  it("contains twelve unique, searchable coach profiles across the three scoped sports", () => {
    expect(DEMO_COACHES).toHaveLength(12);
    expect(new Set(DEMO_COACHES.map((coach) => coach.email)).size).toBe(12);
    expect(DEMO_COACHES.every((coach) => coach.sports.length >= 1 && coach.specialties.length >= 1)).toBe(true);

    const sports = new Set(DEMO_COACHES.flatMap((coach) => coach.sports));
    expect(sports).toEqual(new Set(["Basketball", "Strength", "Running"]));
  });

  it("provides local stock photography for every coach profile", () => {
    expect(
      DEMO_COACHES.every((coach) => {
        const path = join(process.cwd(), "public", coach.photoPath);
        return existsSync(path) && statSync(path).size > 60_000;
      }),
    ).toBe(true);
    expect(existsSync(join(process.cwd(), "scripts", "generate_coach_images.py"))).toBe(false);
  });

  it("provides stable athlete and coach demo accounts", () => {
    expect(DEMO_USERS.athlete.email).toBe("athlete@coachconnect.demo");
    expect(DEMO_USERS.coach.email).toBe("coach@coachconnect.demo");
    expect(DEMO_COACHES.some((coach) => coach.email === DEMO_USERS.coach.email)).toBe(true);
  });

  it("builds future concrete slots relative to a supplied clock", () => {
    const now = new Date("2026-08-05T09:00:00.000Z");
    const slots = buildDemoSlots(now);

    expect(slots.length).toBeGreaterThanOrEqual(24);
    expect(slots.every((slot) => slot.startsAt > now && slot.endsAt > slot.startsAt)).toBe(true);
    expect(new Set(slots.map((slot) => `${slot.coachEmail}:${slot.startsAt.toISOString()}`)).size).toBe(slots.length);
  });

  it("keeps the documented demo password aligned with its stable seed hash", async () => {
    await expect(compare("CoachConnect123!", DEMO_PASSWORD_HASH)).resolves.toBe(true);
  });
});
