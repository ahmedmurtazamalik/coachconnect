import { BookingStatus, PrismaClient, UserRole } from "@prisma/client";
import { buildDemoSlots, DEMO_COACHES, DEMO_PASSWORD_HASH, DEMO_USERS } from "./seed-data";

const prisma = new PrismaClient();

async function upsertActiveSlot(coachId: string, startsAt: Date, endsAt: Date) {
  const existing = await prisma.availabilitySlot.findFirst({ where: { coachId, startsAt, retiredAt: null }, select: { id: true } });
  return existing
    ? prisma.availabilitySlot.update({ where: { id: existing.id }, data: { endsAt } })
    : prisma.availabilitySlot.create({ data: { coachId, startsAt, endsAt } });
}
const SEED_ANCHOR = new Date("2030-01-15T00:00:00.000Z");

async function main() {
  const athlete = await prisma.user.upsert({
    where: { email: DEMO_USERS.athlete.email },
    update: { name: DEMO_USERS.athlete.name, passwordHash: DEMO_PASSWORD_HASH, role: UserRole.ATHLETE },
    create: { ...DEMO_USERS.athlete, passwordHash: DEMO_PASSWORD_HASH, role: UserRole.ATHLETE },
  });
  await prisma.athleteProfile.upsert({
    where: { userId: athlete.id },
    update: {
      bio: "I am a recreational athlete building consistent technique, confidence, and sustainable training habits.",
      sports: ["Basketball", "Strength"],
      experienceLevel: "Intermediate",
      locationLabel: "Austin, TX",
      latitude: 30.2672,
      longitude: -97.7431,
      goals: "Improve movement quality, build strength, and stay consistent week to week.",
    },
    create: {
      userId: athlete.id,
      bio: "I am a recreational athlete building consistent technique, confidence, and sustainable training habits.",
      sports: ["Basketball", "Strength"],
      experienceLevel: "Intermediate",
      locationLabel: "Austin, TX",
      latitude: 30.2672,
      longitude: -97.7431,
      goals: "Improve movement quality, build strength, and stay consistent week to week.",
    },
  });

  const coachByEmail = new Map<string, string>();
  for (const coach of DEMO_COACHES) {
    const user = await prisma.user.upsert({
      where: { email: coach.email },
      update: { name: coach.name, passwordHash: DEMO_PASSWORD_HASH, role: UserRole.COACH },
      create: { email: coach.email, name: coach.name, passwordHash: DEMO_PASSWORD_HASH, role: UserRole.COACH },
    });
    coachByEmail.set(coach.email, user.id);
    await prisma.coachProfile.upsert({
      where: { userId: user.id },
      update: { headline: coach.headline, bio: coach.bio, hourlyRateCents: coach.hourlyRateCents, locationLabel: coach.locationLabel, latitude: coach.latitude, longitude: coach.longitude, trainingFormats: coach.trainingFormats, sports: coach.sports, specialties: coach.specialties, levels: coach.levels, coachingStyle: coach.coachingStyle, photoPath: coach.photoPath },
      create: { userId: user.id, headline: coach.headline, bio: coach.bio, hourlyRateCents: coach.hourlyRateCents, locationLabel: coach.locationLabel, latitude: coach.latitude, longitude: coach.longitude, trainingFormats: coach.trainingFormats, sports: coach.sports, specialties: coach.specialties, levels: coach.levels, coachingStyle: coach.coachingStyle, photoPath: coach.photoPath },
    });
  }

  for (const slot of buildDemoSlots(SEED_ANCHOR)) {
    const coachId = coachByEmail.get(slot.coachEmail);
    if (!coachId) throw new Error(`Missing seeded coach ${slot.coachEmail}`);
    await upsertActiveSlot(coachId, slot.startsAt, slot.endsAt);
  }

  const demoCoachId = coachByEmail.get(DEMO_USERS.coach.email);
  if (!demoCoachId) throw new Error("Missing primary demo coach");
  const completedSlot = await upsertActiveSlot(demoCoachId, new Date("2026-07-01T10:00:00.000Z"), new Date("2026-07-01T11:00:00.000Z"));
  const completedBooking = await prisma.booking.findFirst({ where: { slotId: completedSlot.id, athleteId: athlete.id } });
  if (completedBooking) {
    await prisma.booking.update({ where: { id: completedBooking.id }, data: { status: BookingStatus.COMPLETED } });
  } else {
    await prisma.booking.create({ data: { athleteId: athlete.id, coachId: demoCoachId, slotId: completedSlot.id, status: BookingStatus.COMPLETED, goal: "Improve serve consistency" } });
  }

  console.info(`Seeded ${DEMO_COACHES.length} coaches and one athlete.`);
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
