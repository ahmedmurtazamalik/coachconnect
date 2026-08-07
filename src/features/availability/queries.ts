import { prisma } from "@/src/lib/prisma";

export type CoachAvailability = {
  id: string;
  startsAt: Date;
  endsAt: Date;
  isBooked: boolean;
  hasHistory: boolean;
};

export async function listCoachAvailability(coachId: string): Promise<CoachAvailability[]> {
  const slots = await prisma.availabilitySlot.findMany({
    where: { coachId, retiredAt: null, startsAt: { gt: new Date() } },
    include: {
      bookings: { where: { status: { in: ["REQUESTED", "CONFIRMED"] } }, select: { id: true } },
      _count: { select: { bookings: true } },
    },
    orderBy: { startsAt: "asc" },
  });
  return slots.map((slot) => ({ id: slot.id, startsAt: slot.startsAt, endsAt: slot.endsAt, isBooked: slot.bookings.length > 0, hasHistory: slot._count.bookings > 0 }));
}
