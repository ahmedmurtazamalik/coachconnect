"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/src/features/auth/guards";
import { prisma } from "@/src/lib/prisma";
import { cancelBooking, completeBooking, reserveBooking } from "./service";

export type BookingState = { error?: string };

export async function reserveBookingAction(
  _previousState: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const user = await requireRole("ATHLETE");
  const slotId = String(formData.get("slotId") ?? "");
  let coachId: string | undefined;

  try {
    await prisma.$transaction(async (tx) => {
      await reserveBooking(
        { slotId, goal: String(formData.get("goal") ?? "") || undefined },
        user,
        {
          findSlot: async (id) => {
            const slot = await tx.availabilitySlot.findUnique({
              where: { id },
              select: {
                id: true,
                coachId: true,
                startsAt: true,
                booking: { select: { id: true } },
                coach: { select: { role: true } },
              },
            });
            coachId = slot?.coachId;
            return slot;
          },
          create: (input) => tx.booking.create({ data: input }),
        },
      );
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "That slot was just booked. Choose another time." };
    }
    const code = error instanceof Error ? error.message : "";
    if (["SLOT_ALREADY_BOOKED", "SLOT_NOT_FUTURE", "SLOT_NOT_FOUND"].includes(code)) {
      return { error: "That slot is no longer available. Choose another time." };
    }
    return { error: "We could not confirm the booking. Please try again." };
  }

  revalidatePath("/dashboard");
  if (coachId) revalidatePath(`/coaches/${coachId}`);
  redirect("/dashboard?booked=1");
}

export async function cancelBookingAction(bookingId: string): Promise<never> {
  const user = await requireRole("ATHLETE");
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, select: { coachId: true } });
  let message = "Booking cancelled. The slot is open again.";
  try {
    await cancelBooking(bookingId, user, {
      removeIfConfirmed: async (id, athleteId) => {
        const result = await prisma.booking.deleteMany({ where: { id, athleteId, status: "CONFIRMED" } });
        return result.count === 1;
      },
    });
    revalidatePath("/dashboard");
    if (booking) revalidatePath(`/coaches/${booking.coachId}`);
  } catch {
    message = "That booking is completed, missing, or no longer cancellable.";
  }
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}

export async function completeBookingAction(bookingId: string): Promise<never> {
  const user = await requireRole("COACH");
  let message = "Booking marked completed.";
  try {
    await completeBooking(bookingId, user, {
      markCompletedIfConfirmed: async (id, coachId) => {
        const result = await prisma.booking.updateMany({
          where: { id, coachId, status: "CONFIRMED" },
          data: { status: "COMPLETED" },
        });
        return result.count === 1;
      },
    });
    revalidatePath("/dashboard");
  } catch {
    message = "That booking is missing, already completed, or no longer completable.";
  }
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}
