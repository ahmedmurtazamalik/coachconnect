import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const runId = randomUUID();
const testTag = `day2-postgres-${runId}`;
const fixtureUserIds: string[] = [];

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

async function main() {
  const baseStart = new Date();
  baseStart.setUTCFullYear(baseStart.getUTCFullYear() + 10);
  baseStart.setUTCHours(10, 0, 0, 0);

  const [athlete, coach] = await prisma.$transaction([
    prisma.user.create({
      data: {
        email: `day2-athlete-${runId}@example.invalid`,
        name: "Day 2 test athlete",
        passwordHash: "not-an-authentication-credential",
        role: "ATHLETE",
      },
      select: { id: true },
    }),
    prisma.user.create({
      data: {
        email: `day2-coach-${runId}@example.invalid`,
        name: "Day 2 test coach",
        passwordHash: "not-an-authentication-credential",
        role: "COACH",
      },
      select: { id: true },
    }),
  ]);
  fixtureUserIds.push(athlete.id, coach.id);

  const overlapping = await Promise.allSettled([
    prisma.availabilitySlot.create({ data: { coachId: coach.id, startsAt: baseStart, endsAt: addMinutes(baseStart, 60) } }),
    prisma.availabilitySlot.create({ data: { coachId: coach.id, startsAt: addMinutes(baseStart, 30), endsAt: addMinutes(baseStart, 90) } }),
  ]);
  assert.equal(overlapping.filter((result) => result.status === "fulfilled").length, 1, "PostgreSQL must accept exactly one overlapping slot");
  assert.equal(overlapping.filter((result) => result.status === "rejected").length, 1, "PostgreSQL must reject the concurrent overlap");

  const duplicateStart = addMinutes(baseStart, 24 * 60);
  const duplicateSlot = await prisma.availabilitySlot.create({
    data: { coachId: coach.id, startsAt: duplicateStart, endsAt: addMinutes(duplicateStart, 60) },
  });
  const duplicateBookings = await Promise.allSettled([
    prisma.booking.create({ data: { athleteId: athlete.id, coachId: coach.id, slotId: duplicateSlot.id, goal: testTag } }),
    prisma.booking.create({ data: { athleteId: athlete.id, coachId: coach.id, slotId: duplicateSlot.id, goal: testTag } }),
  ]);
  assert.equal(duplicateBookings.filter((result) => result.status === "fulfilled").length, 1, "PostgreSQL must accept exactly one booking per slot");
  assert.equal(duplicateBookings.filter((result) => result.status === "rejected").length, 1, "PostgreSQL must reject the concurrent duplicate booking");

  const lifecycleStart = addMinutes(baseStart, 2 * 24 * 60);
  const lifecycleSlot = await prisma.availabilitySlot.create({
    data: { coachId: coach.id, startsAt: lifecycleStart, endsAt: addMinutes(lifecycleStart, 60) },
  });
  const lifecycleBooking = await prisma.booking.create({
    data: { athleteId: athlete.id, coachId: coach.id, slotId: lifecycleSlot.id, goal: testTag, status: "CONFIRMED" },
  });
  const [cancelled, completed] = await Promise.all([
    prisma.booking.updateMany({ where: { id: lifecycleBooking.id, athleteId: athlete.id, status: "CONFIRMED" }, data: { status: "CANCELLED_BY_ATHLETE" } }),
    prisma.booking.updateMany({ where: { id: lifecycleBooking.id, coachId: coach.id, status: "CONFIRMED" }, data: { status: "COMPLETED" } }),
  ]);
  assert.equal(cancelled.count + completed.count, 1, "Exactly one lifecycle transition must win");

  console.log(JSON.stringify({
    overlap: "one accepted, one rejected",
    duplicateBooking: "one accepted, one rejected",
    lifecycleRace: cancelled.count === 1 ? "cancellation won atomically" : "completion won atomically",
  }));
}

main()
  .finally(async () => {
    if (fixtureUserIds.length) {
      await prisma.booking.deleteMany({
        where: { OR: [{ athleteId: { in: fixtureUserIds } }, { coachId: { in: fixtureUserIds } }] },
      });
      await prisma.availabilitySlot.deleteMany({ where: { coachId: { in: fixtureUserIds } } });
      await prisma.user.deleteMany({ where: { id: { in: fixtureUserIds } } });
    }
    await prisma.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
