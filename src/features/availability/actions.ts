"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOnboardedRole } from "@/src/features/auth/guards";
import { assertOnboardedTransactionRole } from "@/src/features/auth/transaction-guards";
import { prisma } from "@/src/lib/prisma";
import { createAvailability, deleteAvailability } from "./service";

export type AvailabilityState = { error?: string; success?: string };

function utcDateTime(value: FormDataEntryValue | null) {
  const raw = String(value ?? "");
  return raw.endsWith("Z") ? raw : `${raw}:00.000Z`;
}

export async function createAvailabilityAction(_previousState: AvailabilityState, formData: FormData): Promise<AvailabilityState> {
  const user = await requireOnboardedRole("COACH");
  try {
    await prisma.$transaction(async tx => {
      const live = await assertOnboardedTransactionRole(tx, user.id, "COACH");
      await createAvailability(
        { startsAt: utcDateTime(formData.get("startsAt")), endsAt: utcDateTime(formData.get("endsAt")) },
        { id: live.id, role: live.role },
        {
          findOverlap: (coachId, startsAt, endsAt) => tx.availabilitySlot.findFirst({ where: { coachId, retiredAt: null, startsAt: { lt: endsAt }, endsAt: { gt: startsAt } }, select: { id: true } }),
          create: (coachId, slot) => tx.availabilitySlot.create({ data: { coachId, ...slot } }),
        },
      );
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P2004" || error.code === "P2034")) return { error: "That time conflicts with another change. Refresh and try again." };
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
  const user = await requireOnboardedRole("COACH");
  let message = "Availability removed.";
  try {
    await prisma.$transaction(async tx => {
      const live = await assertOnboardedTransactionRole(tx, user.id, "COACH");
      await deleteAvailability(slotId, { id: live.id, role: live.role }, {
        removeIfOwnedAndOpen: async (id, coachId, now) => (await tx.availabilitySlot.deleteMany({ where: { id, coachId, retiredAt: null, startsAt: { gt: now }, bookings: { none: {} } } })).count === 1,
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    revalidatePath("/dashboard");
    revalidatePath(`/coaches/${user.id}`);
  } catch { message = "That availability is booked, expired, missing, or no longer removable."; }
  redirect(`/dashboard?notice=${encodeURIComponent(message)}`);
}
