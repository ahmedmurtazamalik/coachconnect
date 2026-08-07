"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { requireRole } from "@/src/features/auth/guards";
import { assertProfileMutationEligibility } from "@/src/features/auth/transaction-guards";
import { validateProfilePhoto, type ValidatedProfilePhoto } from "@/src/features/profile-photos/service";
import { completeCoachProfile } from "./service";

export type CoachProfileState = { error?: string };

async function optionalProfilePhoto(formData: FormData): Promise<ValidatedProfilePhoto | null> {
  const value = formData.get("profilePhoto");
  if (!(value instanceof File) || value.size === 0) return null;
  return validateProfilePhoto(value);
}

function coachProfileError(error: unknown) {
  if (!(error instanceof Error)) return "Check every profile field and select at least one sport and level.";
  if (error.message === "PROFILE_PHOTO_TOO_LARGE") return "Choose a profile photo no larger than 750 KiB.";
  if (error.message === "INVALID_PROFILE_PHOTO_TYPE" || error.message === "INVALID_PROFILE_PHOTO_DATA") return "Choose a valid PNG, JPEG, or WebP profile photo.";
  return "Check every profile field and select at least one sport and level.";
}

export async function completeCoachProfileAction(
  _previousState: CoachProfileState,
  formData: FormData,
): Promise<CoachProfileState> {
  const user = await requireRole("COACH");
  const rateInDollars = Number(formData.get("hourlyRateDollars"));

  try {
    const [photo, existingProfile] = await Promise.all([
      optionalProfilePhoto(formData),
      prisma.coachProfile.findUnique({ where: { userId: user.id }, select: { photoPath: true } }),
    ]);
    const input = {
      headline: formData.get("headline"),
      bio: formData.get("bio"),
      sports: formData.getAll("sports"),
      specialties: String(formData.get("specialties") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
      levels: formData.getAll("levels"),
      coachingStyle: formData.get("coachingStyle"),
      hourlyRateCents: Math.round(rateInDollars * 100),
      locationLabel: formData.get("locationLabel"),
      latitude: formData.get("latitude") === null ? Number.NaN : Number(formData.get("latitude")),
      longitude: formData.get("longitude") === null ? Number.NaN : Number(formData.get("longitude")),
      trainingFormats: formData.getAll("trainingFormats"),
      photoPath: existingProfile?.photoPath ?? "/coaches/coach-01.jpg",
    };

    await completeCoachProfile(input, user, {
      upsert: (userId, profile) => prisma.$transaction(async (tx) => {
        await assertProfileMutationEligibility(tx, userId, "COACH");
        await tx.coachProfile.upsert({ where: { userId }, update: profile, create: { userId, ...profile } });
        if (photo) {
          await tx.profilePhoto.upsert({
            where: { userId },
            update: { data: photo.bytes, mimeType: photo.mimeType, byteSize: photo.bytes.byteLength, contentHash: photo.contentHash },
            create: { userId, data: photo.bytes, mimeType: photo.mimeType, byteSize: photo.bytes.byteLength, contentHash: photo.contentHash },
          });
        }
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }),
    });
  } catch (error) {
    return { error: coachProfileError(error) };
  }

  revalidatePath("/");
  revalidatePath("/coaches");
  revalidatePath(`/coaches/${user.id}`);
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
