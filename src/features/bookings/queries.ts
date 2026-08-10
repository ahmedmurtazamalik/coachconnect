import { trainingPlanSchema, type TrainingPlan } from "@/src/features/ai/schemas";
import { prisma } from "@/src/lib/prisma";
import { isPublicAthlete, isPublicCoach } from "@/src/features/profiles/public-identity";

export type DashboardBooking = {
  id: string;
  status: "REQUESTED" | "CONFIRMED" | "DECLINED" | "CANCELLED_BY_ATHLETE" | "CANCELLED_BY_COACH" | "COMPLETED";
  goal: string | null;
  startsAt: Date;
  endsAt: Date;
  otherPartyName: string;
  coachId: string;
  coachExists?: boolean;
  athleteId?: string;
  athleteExists?: boolean;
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
      coach: { select: { name: true, role: true, deletedAt: true, coachProfile: { select: { latitude: true, longitude: true } } } },
      review: { select: { rating: true, comment: true } },
      trainingPlan: { select: { goal: true, content: true } },
    },
    orderBy: { slot: { startsAt: "asc" } },
  });
  return bookings.map((booking) => {
    const coachExists = isPublicCoach(booking.coach);
    return {
      id: booking.id,
      status: booking.status,
      goal: booking.goal,
      startsAt: booking.slot.startsAt,
      endsAt: booking.slot.endsAt,
      otherPartyName: coachExists ? booking.coach.name : "Deleted coach",
      coachId: booking.coachId,
      coachExists,
      review: booking.review,
      trainingPlan: readTrainingPlan(booking.trainingPlan),
    };
  });
}

export async function listCoachBookings(coachId: string): Promise<DashboardBooking[]> {
  const bookings = await prisma.booking.findMany({
    where: { coachId },
    include: {
      slot: true,
      athlete: { select: { id: true, name: true, role: true, deletedAt: true, athleteProfile: { select: { latitude: true, longitude: true } } } },
      review: { select: { rating: true, comment: true } },
    },
    orderBy: { slot: { startsAt: "asc" } },
  });
  return bookings.map((booking) => {
    const athleteExists = isPublicAthlete(booking.athlete);
    return {
      id: booking.id,
      status: booking.status,
      goal: booking.goal,
      startsAt: booking.slot.startsAt,
      endsAt: booking.slot.endsAt,
      otherPartyName: athleteExists ? booking.athlete.name : "Unavailable athlete",
      coachId: booking.coachId,
      coachExists: true,
      athleteId: booking.athleteId,
      athleteExists,
      review: booking.review,
      trainingPlan: null,
    };
  });
}
