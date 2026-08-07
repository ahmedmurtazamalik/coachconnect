"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOnboardedRole } from "@/src/features/auth/guards";
import { assertOnboardedTransactionRole } from "@/src/features/auth/transaction-guards";
import { prisma } from "@/src/lib/prisma";
import { approveBooking, cancelBooking, cancelConfirmedBookingByCoach, completeBooking, declineBooking, reserveBooking } from "./service";

export type BookingState = { error?: string };
type Role = "ATHLETE" | "COACH";

function withLiveActor<T>(userId: string, role: Role, operation: (tx: Prisma.TransactionClient, actor: { id: string; role: "ATHLETE" | "COACH" | "DUAL" }) => Promise<T>) {
  return prisma.$transaction(async (tx) => {
    const actor = await assertOnboardedTransactionRole(tx, userId, role);
    return operation(tx, { id: actor.id, role: actor.role });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}

export async function reserveBookingAction(_previousState: BookingState, formData: FormData): Promise<BookingState> {
  const user = await requireOnboardedRole("ATHLETE");
  const slotId = String(formData.get("slotId") ?? "");
  let coachId: string | undefined;
  try {
    await withLiveActor(user.id, "ATHLETE", async (tx, actor) => {
      await reserveBooking({ slotId, goal: String(formData.get("goal") ?? "") || undefined }, actor, {
        findSlot: async (id) => {
          const slot = await tx.availabilitySlot.findUnique({
            where: { id },
            select: {
              id: true, coachId: true, startsAt: true, retiredAt: true,
              bookings: { where: { status: { in: ["REQUESTED", "CONFIRMED"] } }, select: { id: true, status: true } },
              coach: { select: { role: true, deletedAt: true, coachProfile: { select: { userId: true, latitude: true, longitude: true } } } },
            },
          });
          if (slot) await assertOnboardedTransactionRole(tx, slot.coachId, "COACH");
          coachId = slot?.coachId;
          return slot;
        },
        create: (input) => tx.booking.create({ data: input }),
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P2002" || error.code === "P2034")) return { error: "That slot changed while you were booking. Choose a time and try again." };
    const code = error instanceof Error ? error.message : "";
    if (["SLOT_ALREADY_BOOKED", "SLOT_NOT_FUTURE", "SLOT_NOT_FOUND", "SELF_BOOKING_NOT_ALLOWED", "SLOT_COACH_INVALID"].includes(code)) return { error: "That slot is no longer available. Choose another time." };
    return { error: "We could not confirm the booking. Please try again." };
  }
  revalidatePath("/dashboard");
  if (coachId) revalidatePath(`/coaches/${coachId}`);
  redirect("/dashboard?requested=1");
}

export async function cancelBookingAction(bookingId: string): Promise<never> {
  const user = await requireOnboardedRole("ATHLETE");
  let coachId: string | undefined;
  let message = "Booking cancelled. The slot is open again.";
  try {
    await withLiveActor(user.id, "ATHLETE", async (tx, actor) => {
      coachId = (await tx.booking.findUnique({ where: { id: bookingId }, select: { coachId: true } }))?.coachId;
      await cancelBooking(bookingId, actor, {
        removeIfConfirmed: async (id, athleteId, now) => (await tx.booking.updateMany({ where: { id, athleteId, status: { in: ["REQUESTED", "CONFIRMED"] }, slot: { startsAt: { gt: now } } }, data: { status: "CANCELLED_BY_ATHLETE" } })).count === 1,
      });
    });
    revalidatePath("/dashboard");
    if (coachId) revalidatePath(`/coaches/${coachId}`);
  } catch { message = "Only upcoming requested or confirmed sessions can be cancelled."; }
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}

export async function respondToBookingAction(bookingId: string, decision: "accept" | "decline"): Promise<never> {
  const user = await requireOnboardedRole("COACH");
  let message = decision === "accept" ? "Request accepted." : "Request declined.";
  try {
    await withLiveActor(user.id, "COACH", async (tx, actor) => {
      const repository = { transition: async (id: string, ownerId: string, from: "REQUESTED", to: "CONFIRMED" | "DECLINED", now?: Date) => (await tx.booking.updateMany({ where: { id, coachId: ownerId, status: from, ...(to === "CONFIRMED" && now ? { slot: { startsAt: { gt: now } } } : {}) }, data: { status: to } })).count === 1 };
      if (decision === "accept") await approveBooking(bookingId, actor, repository);
      else await declineBooking(bookingId, actor, repository);
    });
  } catch { message = "That request is no longer pending or its session has started."; }
  revalidatePath("/dashboard");
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}

export async function cancelByCoachAction(bookingId: string): Promise<never> {
  const user = await requireOnboardedRole("COACH");
  let message = "Session cancelled. The athlete can still see this record.";
  try {
    await withLiveActor(user.id, "COACH", (tx, actor) => cancelConfirmedBookingByCoach(bookingId, actor, {
      cancel: async (id, coachId, now) => (await tx.booking.updateMany({ where: { id, coachId, status: "CONFIRMED", slot: { startsAt: { gt: now } } }, data: { status: "CANCELLED_BY_COACH" } })).count === 1,
    }));
  } catch { message = "Only upcoming confirmed sessions can be cancelled."; }
  revalidatePath("/dashboard");
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}

export async function completeBookingAction(bookingId: string): Promise<never> {
  const user = await requireOnboardedRole("COACH");
  let message = "Booking marked completed.";
  try {
    await withLiveActor(user.id, "COACH", (tx, actor) => completeBooking(bookingId, actor, {
      markCompletedIfConfirmed: async (id, coachId, now) => (await tx.booking.updateMany({ where: { id, coachId, status: "CONFIRMED", slot: { endsAt: { lte: now } } }, data: { status: "COMPLETED" } })).count === 1,
    }));
    revalidatePath("/dashboard");
  } catch { message = "That booking is missing, already completed, or no longer completable."; }
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}
