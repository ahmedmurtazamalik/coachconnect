"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { requireRole } from "@/src/features/auth/guards";
import { completeCoachProfile } from "./service";

export type CoachProfileState = { error?: string };

export async function completeCoachProfileAction(
  _previousState: CoachProfileState,
  formData: FormData,
): Promise<CoachProfileState> {
  const user = await requireRole("COACH");
  const rateInDollars = Number(formData.get("hourlyRateDollars"));
  const input = {
    headline: formData.get("headline"),
    bio: formData.get("bio"),
    sports: formData.getAll("sports"),
    specialties: String(formData.get("specialties") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    levels: formData.getAll("levels"),
    coachingStyle: formData.get("coachingStyle"),
    hourlyRateCents: Math.round(rateInDollars * 100),
    locationLabel: formData.get("locationLabel"),
    photoPath: formData.get("photoPath"),
  };

  try {
    await completeCoachProfile(input, user, {
      upsert: (userId, profile) => prisma.coachProfile.upsert({
        where: { userId },
        update: profile,
        create: { userId, ...profile },
      }),
    });
  } catch {
    return { error: "Check every profile field and select at least one sport and level." };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
