import { prisma } from "@/src/lib/prisma";

export type DashboardBooking = {
  id: string;
  status: "CONFIRMED" | "COMPLETED";
  goal: string | null;
  startsAt: Date;
  endsAt: Date;
  otherPartyName: string;
  coachId: string;
};

export async function listAthleteBookings(athleteId: string): Promise<DashboardBooking[]> {
  const bookings = await prisma.booking.findMany({
    where: { athleteId },
    include: { slot: true, coach: { select: { name: true } } },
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
  }));
}

export async function listCoachBookings(coachId: string): Promise<DashboardBooking[]> {
  const bookings = await prisma.booking.findMany({
    where: { coachId },
    include: { slot: true, athlete: { select: { name: true } } },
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
  }));
}
