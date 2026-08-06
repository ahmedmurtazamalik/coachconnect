"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/src/features/auth/guards";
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
  const actor = await requireRole("ATHLETE");
  if (!aiRequestAllowed(`plan:${actor.id}`)) return { error: "Plan generation is temporarily rate-limited. Try again later." };

  try {
    await generateBookingTrainingPlan(
      actor,
      { bookingId, goal: formData.get("goal")?.toString() ?? "" },
      {
        findBooking: (id) => prisma.booking.findUnique({
          where: { id },
          select: { id: true, athleteId: true, trainingPlan: { select: { id: true } } },
        }),
        create: ({ bookingId: id, goal, plan }) => prisma.trainingPlan.create({
          data: { bookingId: id, goal, content: plan as Prisma.InputJsonValue },
          select: { id: true },
        }),
      },
      getAiClient(),
    );
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_GENERATED") return { error: "This booking already has a training plan." };
    if (error instanceof Error && error.message === "NOT_GENERATABLE") return { error: "This booking is not eligible for plan generation." };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { error: "This booking already has a training plan." };
    return { error: "We could not generate a safe plan right now. Check the goal and try again later." };
  }

  revalidatePath("/dashboard");
  return { success: "Training plan saved." };
}
