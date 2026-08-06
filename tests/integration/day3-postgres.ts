import assert from "node:assert/strict";
import { Prisma, PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { submitReview } from "../../src/features/reviews/service";
import { generateBookingTrainingPlan } from "../../src/features/training-plans/service";

const prisma = new PrismaClient();
const runId = randomUUID();
const athleteId = `day3-athlete-${runId}`;
const otherAthleteId = `day3-other-${runId}`;
const coachId = `day3-coach-${runId}`;
const bookingIds = [`day3-booking-${runId}`, `day3-constraint-booking-${runId}`];
const slotIds = [`day3-slot-${runId}`, `day3-constraint-slot-${runId}`];
const plan = {
  title: "Two-week progression",
  summary: "Build control before adding speed.",
  weeks: [1, 2].map((week) => ({
    week,
    focus: `Focus ${week}`,
    sessions: [{ name: "Practice", durationMinutes: 40, activities: ["Warm-up", "Drill"] }],
  })),
};

const replacementPlan = {
  ...plan,
  title: "Replacement finishing progression",
  summary: "Replace the earlier plan with finishing consistency work.",
  weeks: plan.weeks.map((week) => ({
    ...week,
    focus: `Replacement focus ${week.week}`,
  })),
};

function fulfilled(results: PromiseSettledResult<unknown>[]) {
  return results.filter((result) => result.status === "fulfilled").length;
}

async function expectDatabaseConstraint(
  label: string,
  expected: { prismaCode: string; sqlState: string; marker: string },
  operation: () => Promise<unknown>,
) {
  try {
    await operation();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === expected.prismaCode) return;
    if (
      error instanceof Prisma.PrismaClientUnknownRequestError
      && error.message.includes(`code: "${expected.sqlState}"`)
      && error.message.includes(expected.marker)
    ) return;
    throw new Error(`${label} failed with an unexpected database error`, { cause: error });
  }
  throw new Error(`${label} unexpectedly succeeded`);
}

async function retry<T>(label: string, operation: () => Promise<T>, attempts = 5): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
    }
  }
  throw new Error(`${label} failed after ${attempts} attempts`, { cause: lastError });
}

async function main() {
  const startsAt = new Date(Date.now() + 7 * 24 * 60 * 60_000);
  const endsAt = new Date(startsAt.getTime() + 60 * 60_000);

  await prisma.user.createMany({ data: [
    { id: athleteId, email: `${athleteId}@example.test`, passwordHash: "integration-only", name: "Day 3 Athlete", role: "ATHLETE" },
    { id: otherAthleteId, email: `${otherAthleteId}@example.test`, passwordHash: "integration-only", name: "Other Athlete", role: "ATHLETE" },
    { id: coachId, email: `${coachId}@example.test`, passwordHash: "integration-only", name: "Day 3 Coach", role: "COACH" },
  ] });
  await prisma.availabilitySlot.createMany({ data: [
    { id: slotIds[0], coachId, startsAt, endsAt },
    { id: slotIds[1], coachId, startsAt: new Date(startsAt.getTime() + 2 * 60 * 60_000), endsAt: new Date(endsAt.getTime() + 2 * 60 * 60_000) },
  ] });
  await prisma.booking.createMany({ data: [
    { id: bookingIds[0], athleteId, coachId, slotId: slotIds[0], status: "COMPLETED", goal: "Improve control" },
    { id: bookingIds[1], athleteId, coachId, slotId: slotIds[1], status: "COMPLETED", goal: "Constraint checks" },
  ] });

  const reviewRepository = {
    findBooking: (id: string) => prisma.booking.findUnique({
      where: { id },
      select: { id: true, athleteId: true, status: true, review: { select: { id: true } } },
    }),
    create: (input: { bookingId: string; rating: number; comment?: string }) => prisma.review.create({
      data: { bookingId: input.bookingId, rating: input.rating, comment: input.comment ?? null },
      select: { id: true },
    }),
  };
  const reviewRace = await Promise.allSettled([
    submitReview({ id: athleteId, role: "ATHLETE" }, { bookingId: bookingIds[0], rating: 5, comment: "Excellent" }, reviewRepository),
    submitReview({ id: athleteId, role: "ATHLETE" }, { bookingId: bookingIds[0], rating: 4 }, reviewRepository),
  ]);
  if (fulfilled(reviewRace) !== 1) throw new Error(`Expected one review winner, received ${fulfilled(reviewRace)}`);
  if (await prisma.review.count({ where: { bookingId: bookingIds[0] } }) !== 1) throw new Error("Review uniqueness was not preserved");

  await submitReview({ id: otherAthleteId, role: "ATHLETE" }, { bookingId: bookingIds[1], rating: 5 }, reviewRepository)
    .then(() => { throw new Error("Cross-athlete review unexpectedly succeeded"); })
    .catch((error) => {
      if (!(error instanceof Error) || error.message !== "NOT_REVIEWABLE") throw error;
    });

  const planRepository = {
    findBooking: (id: string) => prisma.booking.findUnique({
      where: { id },
      select: { id: true, athleteId: true },
    }),
    save: (input: { bookingId: string; goal: string; plan: typeof plan }) => prisma.trainingPlan.upsert({
      where: { bookingId: input.bookingId },
      update: { goal: input.goal, content: input.plan as Prisma.InputJsonValue },
      create: { bookingId: input.bookingId, goal: input.goal, content: input.plan as Prisma.InputJsonValue },
      select: { id: true },
    }),
  };
  let generatedPlan = plan;
  const fakeAi = { parseCoachSearch: async () => ({ keywords: [] }), generateTrainingPlan: async () => generatedPlan };
  const initialSave = await generateBookingTrainingPlan(
    { id: athleteId, role: "ATHLETE" },
    { bookingId: bookingIds[0], goal: "Improve control" },
    planRepository,
    fakeAi,
  );
  generatedPlan = replacementPlan;
  const replacementSave = await generateBookingTrainingPlan(
    { id: athleteId, role: "ATHLETE" },
    { bookingId: bookingIds[0], goal: "Build consistent finishing" },
    planRepository,
    fakeAi,
  );
  const storedPlan = await prisma.trainingPlan.findUnique({ where: { bookingId: bookingIds[0] } });
  if (!storedPlan || initialSave.id !== replacementSave.id || storedPlan.id !== initialSave.id) throw new Error("Regeneration did not preserve the existing plan row");
  if (storedPlan.goal !== "Build consistent finishing") throw new Error("Regeneration did not replace the persisted goal");
  assert.deepEqual(storedPlan.content, replacementPlan, "Regeneration did not replace persisted plan content");
  if (await prisma.trainingPlan.count({ where: { bookingId: bookingIds[0] } }) !== 1) throw new Error("Training-plan uniqueness was not preserved");

  await expectDatabaseConstraint(
    "Out-of-range review constraint",
    { prismaCode: "P2004", sqlState: "23514", marker: "reviews_rating_range" },
    () => prisma.review.create({ data: { bookingId: bookingIds[1], rating: 6 } }),
  );
  await expectDatabaseConstraint(
    "Oversized training goal constraint",
    { prismaCode: "P2000", sqlState: "22001", marker: "character varying(300)" },
    () => prisma.trainingPlan.create({ data: { bookingId: bookingIds[1], goal: "x".repeat(301), content: plan } }),
  );

  console.log(JSON.stringify({ reviewWinners: fulfilled(reviewRace), regeneration: "replaced", constraints: "enforced" }));
}

async function cleanupFixtures() {
  const cleanupErrors: unknown[] = [];
  const operations: Array<[string, () => Promise<unknown>]> = [
    ["review cleanup", () => prisma.review.deleteMany({ where: { bookingId: { in: bookingIds } } })],
    ["training-plan cleanup", () => prisma.trainingPlan.deleteMany({ where: { bookingId: { in: bookingIds } } })],
    ["booking cleanup", () => prisma.booking.deleteMany({ where: { id: { in: bookingIds } } })],
    ["availability cleanup", () => prisma.availabilitySlot.deleteMany({ where: { id: { in: slotIds } } })],
    ["user cleanup", () => prisma.user.deleteMany({ where: { id: { in: [athleteId, otherAthleteId, coachId] } } })],
  ];
  for (const [label, operation] of operations) {
    await retry(label, operation).catch((error) => cleanupErrors.push(error));
  }
  await prisma.$disconnect().catch((error) => cleanupErrors.push(error));
  if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "Day 3 PostgreSQL fixture cleanup failed");
}

main()
  .catch((error) => {
    console.error("Day 3 PostgreSQL acceptance failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanupFixtures().catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
  });
