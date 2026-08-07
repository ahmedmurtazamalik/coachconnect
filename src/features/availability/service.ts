import { availabilitySlotIdSchema, availabilitySlotSchema, type AvailabilitySlotInput, type ParsedAvailabilitySlot } from "./schemas";

type AvailabilityActor = { id: string; role: "ATHLETE" | "COACH" | "DUAL" };

type CreateAvailabilityRepository = {
  findOverlap: (coachId: string, startsAt: Date, endsAt: Date) => Promise<{ id: string } | null>;
  create: (coachId: string, slot: ParsedAvailabilitySlot) => Promise<unknown>;
};

type DeleteAvailabilityRepository = {
  removeIfOwnedAndOpen: (slotId: string, coachId: string, now: Date) => Promise<boolean>;
};

function requireCoach(actor: AvailabilityActor) {
  if (actor.role !== "COACH" && actor.role !== "DUAL") throw new Error("COACH_ROLE_REQUIRED");
}

export async function createAvailability(
  input: AvailabilitySlotInput,
  actor: AvailabilityActor,
  repository: CreateAvailabilityRepository,
  now = new Date(),
): Promise<void> {
  requireCoach(actor);
  const slot = availabilitySlotSchema.parse(input);
  if (slot.startsAt <= now) throw new Error("SLOT_MUST_BE_FUTURE");

  const durationMinutes = (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60_000;
  if (durationMinutes < 30 || durationMinutes > 180) throw new Error("SLOT_DURATION_INVALID");

  const overlap = await repository.findOverlap(actor.id, slot.startsAt, slot.endsAt);
  if (overlap) throw new Error("SLOT_OVERLAPS");
  await repository.create(actor.id, slot);
}

export async function deleteAvailability(
  rawSlotId: string,
  actor: AvailabilityActor,
  repository: DeleteAvailabilityRepository,
  now = new Date(),
): Promise<void> {
  requireCoach(actor);
  const slotId = availabilitySlotIdSchema.parse(rawSlotId);
  const removed = await repository.removeIfOwnedAndOpen(slotId, actor.id, now);
  if (!removed) throw new Error("SLOT_NOT_REMOVABLE");
}
