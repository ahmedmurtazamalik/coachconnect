import { prisma } from "@/src/lib/prisma";

export type CoachAvailability = {
  id: string;
  startsAt: Date;
  endsAt: Date;
  isBooked: boolean;
};

export async function listCoachAvailability(coachId: string): Promise<CoachAvailability[]> {
  const slots = await prisma.availabilitySlot.findMany({
    where: { coachId, startsAt: { gt: new Date() } },
    include: { booking: { select: { id: true } } },
    orderBy: { startsAt: "asc" },
  });
  return slots.map((slot) => ({ id: slot.id, startsAt: slot.startsAt, endsAt: slot.endsAt, isBooked: slot.booking !== null }));
}
