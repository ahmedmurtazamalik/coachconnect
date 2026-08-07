import { bookingIdSchema, bookingRequestSchema, type BookingRequestInput } from "./schemas";

type BookingActor = { id: string; role: "ATHLETE" | "COACH" | "DUAL" };

type ReserveRepository = {
  findSlot: (slotId: string) => Promise<{
    id: string;
    coachId: string;
    startsAt: Date;
    retiredAt?: Date | null;
    bookings: Array<{ id: string; status: string }>;
    coach: { role: "ATHLETE" | "COACH" | "DUAL"; deletedAt: Date | null; coachProfile: { userId: string; latitude: number | null; longitude: number | null } | null };
  } | null>;
  create: (input: { athleteId: string; coachId: string; slotId: string; status: "REQUESTED"; goal?: string }) => Promise<unknown>;
};

type CancelRepository = {
  removeIfConfirmed: (bookingId: string, athleteId: string, now: Date) => Promise<boolean>;
};

type CompleteRepository = {
  markCompletedIfConfirmed: (bookingId: string, coachId: string, now: Date) => Promise<boolean>;
};

export async function reserveBooking(
  input: BookingRequestInput,
  actor: BookingActor,
  repository: ReserveRepository,
  now = new Date(),
): Promise<void> {
  if (!["ATHLETE", "DUAL"].includes(actor.role)) throw new Error("ATHLETE_ROLE_REQUIRED");
  const request = bookingRequestSchema.parse(input);
  const slot = await repository.findSlot(request.slotId);
  if (!slot || slot.retiredAt) throw new Error("SLOT_NOT_FOUND");
  if (
    !["COACH", "DUAL"].includes(slot.coach.role)
    || slot.coach.deletedAt
    || !slot.coach.coachProfile
    || !Number.isFinite(slot.coach.coachProfile.latitude)
    || !Number.isFinite(slot.coach.coachProfile.longitude)
  ) throw new Error("SLOT_COACH_INVALID");
  if (slot.coachId === actor.id) throw new Error("SELF_BOOKING_NOT_ALLOWED");
  if (slot.startsAt <= now) throw new Error("SLOT_NOT_FUTURE");
  if (slot.bookings.length) throw new Error("SLOT_ALREADY_BOOKED");

  await repository.create({
    athleteId: actor.id,
    coachId: slot.coachId,
    slotId: slot.id,
    status: "REQUESTED",
    ...(request.goal ? { goal: request.goal } : {}),
  });
}

export async function cancelBooking(
  rawBookingId: string,
  actor: BookingActor,
  repository: CancelRepository,
  now = new Date(),
): Promise<void> {
  if (!["ATHLETE", "DUAL"].includes(actor.role)) throw new Error("ATHLETE_ROLE_REQUIRED");
  const bookingId = bookingIdSchema.parse(rawBookingId);
  const removed = await repository.removeIfConfirmed(bookingId, actor.id, now);
  if (!removed) throw new Error("BOOKING_NOT_CANCELLABLE");
}

export async function completeBooking(
  rawBookingId: string,
  actor: BookingActor,
  repository: CompleteRepository,
  now = new Date(),
): Promise<void> {
  if (!["COACH", "DUAL"].includes(actor.role)) throw new Error("COACH_ROLE_REQUIRED");
  const bookingId = bookingIdSchema.parse(rawBookingId);
  const completed = await repository.markCompletedIfConfirmed(bookingId, actor.id, now);
  if (!completed) throw new Error("BOOKING_NOT_COMPLETABLE");
}

type TransitionRepository = { transition: (bookingId: string, coachId: string, from: "REQUESTED", to: "CONFIRMED" | "DECLINED", now?: Date) => Promise<boolean> };
type CoachCancelRepository = { cancel: (bookingId: string, coachId: string, now: Date) => Promise<boolean> };

export async function approveBooking(rawId: string, actor: BookingActor, repository: TransitionRepository, now = new Date()) {
  if (!["COACH", "DUAL"].includes(actor.role)) throw new Error("COACH_ROLE_REQUIRED");
  if (!await repository.transition(bookingIdSchema.parse(rawId), actor.id, "REQUESTED", "CONFIRMED", now)) throw new Error("BOOKING_NOT_REQUESTED");
}

export async function declineBooking(rawId: string, actor: BookingActor, repository: TransitionRepository) {
  if (!["COACH", "DUAL"].includes(actor.role)) throw new Error("COACH_ROLE_REQUIRED");
  if (!await repository.transition(bookingIdSchema.parse(rawId), actor.id, "REQUESTED", "DECLINED")) throw new Error("BOOKING_NOT_REQUESTED");
}

export async function cancelConfirmedBookingByCoach(rawId: string, actor: BookingActor, repository: CoachCancelRepository, now = new Date()) {
  if (!["COACH", "DUAL"].includes(actor.role)) throw new Error("COACH_ROLE_REQUIRED");
  if (!await repository.cancel(bookingIdSchema.parse(rawId), actor.id, now)) throw new Error("BOOKING_NOT_CANCELLABLE");
}
