import { trainingPlanSchema, type TrainingPlan } from "@/src/features/ai/schemas";
import { prisma } from "@/src/lib/prisma";

export type DashboardBooking = {
  id: string;
  status: "CONFIRMED" | "COMPLETED";
  goal: string | null;
  startsAt: Date;
  endsAt: Date;
  otherPartyName: string;
  coachId: string;
  review: { rating: number; comment: string | null } | null;
  trainingPlan: { goal: string; plan: TrainingPlan | null } | null;
};

function readTrainingPlan(value: { goal: string; content: unknown } | null): DashboardBooking["trainingPlan"] {
  if (!value) return null;
  const parsed = trainingPlanSchema.safeParse(value.content);
  return { goal: value.goal, plan: parsed.success ? parsed.data : null };
}

export async function listAthleteBookings(athleteId: string): Promise<DashboardBooking[]> {
  const bookings = await prisma.booking.findMany({
    where: { athleteId },
    include: {
      slot: true,
      coach: { select: { name: true } },
      review: { select: { rating: true, comment: true } },
      trainingPlan: { select: { goal: true, content: true } },
    },
    orderBy: { slot: { startsAt: "asc" } },
  });
  return bookings.map((booking) => ({
    id: booking.id,
    status: booking.status,
    goal: booking.goal,
    startsAt: booking.slot.startsAt,
    endsAt: booking.slot.endsAt,
    otherPartyName: booking.coach.name,
    coachId: booking.coachId,
    review: booking.review,
    trainingPlan: readTrainingPlan(booking.trainingPlan),
  }));
}

export async function listCoachBookings(coachId: string): Promise<DashboardBooking[]> {
  const bookings = await prisma.booking.findMany({
    where: { coachId },
    include: { slot: true, athlete: { select: { name: true } }, review: { select: { rating: true, comment: true } } },
    orderBy: { slot: { startsAt: "asc" } },
  });
  return bookings.map((booking) => ({
    id: booking.id,
    status: booking.status,
    goal: booking.goal,
    startsAt: booking.slot.startsAt,
    endsAt: booking.slot.endsAt,
    otherPartyName: booking.athlete.name,
    coachId: booking.coachId,
    review: booking.review,
    trainingPlan: null,
  }));
}
