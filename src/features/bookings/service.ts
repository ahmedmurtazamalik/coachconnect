import { bookingIdSchema, bookingRequestSchema, type BookingRequestInput } from "./schemas";

type BookingActor = { id: string; role: "ATHLETE" | "COACH" };

type ReserveRepository = {
  findSlot: (slotId: string) => Promise<{
    id: string;
    coachId: string;
    startsAt: Date;
    booking: { id: string } | null;
    coach: { role: "ATHLETE" | "COACH" };
  } | null>;
  create: (input: { athleteId: string; coachId: string; slotId: string; goal?: string }) => Promise<unknown>;
};

type CancelRepository = {
  removeIfConfirmed: (bookingId: string, athleteId: string) => Promise<boolean>;
};

type CompleteRepository = {
  markCompletedIfConfirmed: (bookingId: string, coachId: string) => Promise<boolean>;
};

export async function reserveBooking(
  input: BookingRequestInput,
  actor: BookingActor,
  repository: ReserveRepository,
  now = new Date(),
): Promise<void> {
  if (actor.role !== "ATHLETE") throw new Error("ATHLETE_ROLE_REQUIRED");
  const request = bookingRequestSchema.parse(input);
  const slot = await repository.findSlot(request.slotId);
  if (!slot) throw new Error("SLOT_NOT_FOUND");
  if (slot.coach.role !== "COACH") throw new Error("SLOT_COACH_INVALID");
  if (slot.startsAt <= now) throw new Error("SLOT_NOT_FUTURE");
  if (slot.booking) throw new Error("SLOT_ALREADY_BOOKED");

  await repository.create({
    athleteId: actor.id,
    coachId: slot.coachId,
    slotId: slot.id,
    ...(request.goal ? { goal: request.goal } : {}),
  });
}

export async function cancelBooking(
  rawBookingId: string,
  actor: BookingActor,
  repository: CancelRepository,
): Promise<void> {
  if (actor.role !== "ATHLETE") throw new Error("ATHLETE_ROLE_REQUIRED");
  const bookingId = bookingIdSchema.parse(rawBookingId);
  const removed = await repository.removeIfConfirmed(bookingId, actor.id);
  if (!removed) throw new Error("BOOKING_NOT_CANCELLABLE");
}

export async function completeBooking(
  rawBookingId: string,
  actor: BookingActor,
  repository: CompleteRepository,
): Promise<void> {
  if (actor.role !== "COACH") throw new Error("COACH_ROLE_REQUIRED");
  const bookingId = bookingIdSchema.parse(rawBookingId);
  const completed = await repository.markCompletedIfConfirmed(bookingId, actor.id);
  if (!completed) throw new Error("BOOKING_NOT_COMPLETABLE");
}
