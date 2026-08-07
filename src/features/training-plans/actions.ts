"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireOnboardedRole } from "@/src/features/auth/guards";
import { assertOnboardedTransactionRole } from "@/src/features/auth/transaction-guards";
import { getAiClient } from "@/src/features/ai/config";
import { aiRequestAllowed } from "@/src/features/ai/rate-limit";
import { prisma } from "@/src/lib/prisma";
import { generateBookingTrainingPlan } from "./service";

export type TrainingPlanState = { error?: string; success?: string };

export async function generateTrainingPlanAction(
  bookingId: string,
  _previousState: TrainingPlanState,
  formData: FormData,
): Promise<TrainingPlanState> {
  const actor = await requireOnboardedRole("ATHLETE");
  if (!aiRequestAllowed(`plan:${actor.id}`)) return { error: "Plan generation is temporarily rate-limited. Try again later." };

  try {
    await generateBookingTrainingPlan(
      actor,
      { bookingId, goal: formData.get("goal")?.toString() ?? "" },
      {
        findBooking: (id) => prisma.booking.findUnique({
          where: { id },
          select: { id: true, athleteId: true },
        }),
        save: ({ bookingId: id, goal, plan }) => prisma.$transaction(async tx => {
          await assertOnboardedTransactionRole(tx, actor.id, "ATHLETE");
          const owned = await tx.booking.findFirst({ where: { id, athleteId: actor.id }, select: { id: true } });
          if (!owned) throw new Error("NOT_GENERATABLE");
          return tx.trainingPlan.upsert({
            where: { bookingId: id },
            update: { goal, content: plan as Prisma.InputJsonValue },
            create: { bookingId: id, goal, content: plan as Prisma.InputJsonValue },
            select: { id: true },
          });
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }),
      },
      getAiClient(),
    );
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_GENERATABLE") return { error: "This booking is not eligible for plan generation." };
    return { error: "We could not generate a safe plan right now. Check the goal and try again later." };
  }

  revalidatePath("/dashboard");
  return { success: "Training plan saved." };
}
