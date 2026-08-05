"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/src/features/auth/guards";
import { prisma } from "@/src/lib/prisma";
import { createAvailability, deleteAvailability } from "./service";

export type AvailabilityState = { error?: string; success?: string };

function utcDateTime(value: FormDataEntryValue | null) {
  const raw = String(value ?? "");
  return raw.endsWith("Z") ? raw : `${raw}:00.000Z`;
}

export async function createAvailabilityAction(
  _previousState: AvailabilityState,
  formData: FormData,
): Promise<AvailabilityState> {
  const user = await requireRole("COACH");
  try {
    await createAvailability(
      { startsAt: utcDateTime(formData.get("startsAt")), endsAt: utcDateTime(formData.get("endsAt")) },
      user,
      {
        findOverlap: (coachId, startsAt, endsAt) => prisma.availabilitySlot.findFirst({
          where: { coachId, startsAt: { lt: endsAt }, endsAt: { gt: startsAt } },
          select: { id: true },
        }),
        create: (coachId, slot) => prisma.availabilitySlot.create({ data: { coachId, ...slot } }),
      },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2004") {
      return { error: "That time overlaps an existing slot." };
    }
    const code = error instanceof Error ? error.message : "";
    if (code === "SLOT_OVERLAPS") return { error: "That time overlaps an existing slot." };
    if (code === "SLOT_MUST_BE_FUTURE") return { error: "Availability must start in the future." };
    if (code === "SLOT_DURATION_INVALID") return { error: "Sessions must be between 30 minutes and 3 hours." };
    return { error: "Check both UTC date/time values and try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/coaches/${user.id}`);
  return { success: "Availability added." };
}

export async function deleteAvailabilityAction(slotId: string): Promise<never> {
  const user = await requireRole("COACH");
  let message = "Availability removed.";
  try {
    await deleteAvailability(slotId, user, {
      removeIfOwnedAndOpen: async (id, coachId, now) => {
        const result = await prisma.availabilitySlot.deleteMany({
          where: { id, coachId, startsAt: { gt: now }, booking: null },
        });
        return result.count === 1;
      },
    });
    revalidatePath("/dashboard");
    revalidatePath(`/coaches/${user.id}`);
  } catch {
    message = "That availability is booked, expired, missing, or no longer removable.";
  }
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}
