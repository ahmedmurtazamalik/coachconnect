import { describe, expect, it } from "vitest";
import { coachWhereFromIntent } from "@/src/features/coaches/queries";

describe("grounded AI coach query", () => {
  it("translates every validated intent field into Prisma conditions", () => {
    const where = coachWhereFromIntent({
      sport: "Running",
      level: "Beginner",
      coachingStyle: "patient",
      keywords: ["endurance"],
    });

    expect(where.AND).toEqual(expect.arrayContaining([
      { sports: { has: "Running" } },
      { levels: { has: "Beginner" } },
      { coachingStyle: { contains: "patient", mode: "insensitive" } },
      { OR: expect.arrayContaining([
        { headline: { contains: "endurance", mode: "insensitive" } },
        { specialties: { hasSome: expect.arrayContaining(["endurance", "Endurance"]) } },
        { user: { name: { contains: "endurance", mode: "insensitive" } } },
      ]) },
    ]));
  });
});
