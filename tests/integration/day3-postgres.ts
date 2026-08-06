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

function fulfilled(results: PromiseSettledResult<unknown>[]) {
  return results.filter((result) => result.status === "fulfilled").length;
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
      select: { id: true, athleteId: true, trainingPlan: { select: { id: true } } },
    }),
    create: (input: { bookingId: string; goal: string; plan: typeof plan }) => prisma.trainingPlan.create({
      data: { bookingId: input.bookingId, goal: input.goal, content: input.plan as Prisma.InputJsonValue },
      select: { id: true },
    }),
  };
  const fakeAi = { parseCoachSearch: async () => ({ keywords: [] }), generateTrainingPlan: async () => plan };
  const planRace = await Promise.allSettled([
    generateBookingTrainingPlan({ id: athleteId, role: "ATHLETE" }, { bookingId: bookingIds[0], goal: "Improve control" }, planRepository, fakeAi),
    generateBookingTrainingPlan({ id: athleteId, role: "ATHLETE" }, { bookingId: bookingIds[0], goal: "Improve control" }, planRepository, fakeAi),
  ]);
  if (fulfilled(planRace) !== 1) throw new Error(`Expected one plan winner, received ${fulfilled(planRace)}`);
  if (await prisma.trainingPlan.count({ where: { bookingId: bookingIds[0] } }) !== 1) throw new Error("Training-plan uniqueness was not preserved");

  await prisma.review.create({ data: { bookingId: bookingIds[1], rating: 6 } })
    .then(() => { throw new Error("Out-of-range review unexpectedly succeeded"); })
    .catch((error) => {
      if (error instanceof Error && error.message === "Out-of-range review unexpectedly succeeded") throw error;
    });
  await prisma.trainingPlan.create({ data: { bookingId: bookingIds[1], goal: "x".repeat(301), content: plan } })
    .then(() => { throw new Error("Oversized goal unexpectedly succeeded"); })
    .catch((error) => {
      if (error instanceof Error && error.message === "Oversized goal unexpectedly succeeded") throw error;
    });

  console.log(JSON.stringify({ reviewWinners: fulfilled(reviewRace), planWinners: fulfilled(planRace), constraints: "enforced" }));
}

main().finally(async () => {
  await prisma.review.deleteMany({ where: { bookingId: { in: bookingIds } } });
  await prisma.trainingPlan.deleteMany({ where: { bookingId: { in: bookingIds } } });
  await prisma.booking.deleteMany({ where: { id: { in: bookingIds } } });
  await prisma.availabilitySlot.deleteMany({ where: { id: { in: slotIds } } });
  await prisma.user.deleteMany({ where: { id: { in: [athleteId, otherAthleteId, coachId] } } });
  await prisma.$disconnect();
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
