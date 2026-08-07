"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/src/features/auth/guards";
import { assertProfileMutationEligibility } from "@/src/features/auth/transaction-guards";
import { prisma } from "@/src/lib/prisma";
import { validateProfilePhoto, type ValidatedProfilePhoto } from "@/src/features/profile-photos/service";
import { completeAthleteProfile } from "./service";

export type AthleteProfileState = { error?: string };

function profilePhotoError(error: unknown) {
  if (!(error instanceof Error)) return "Check every athlete profile field.";
  if (error.message === "PROFILE_PHOTO_TOO_LARGE") return "Choose a profile photo no larger than 750 KiB.";
  if (error.message === "INVALID_PROFILE_PHOTO_TYPE" || error.message === "INVALID_PROFILE_PHOTO_DATA") return "Choose a valid PNG, JPEG, or WebP profile photo.";
  return "Check every athlete profile field and select at least one sport.";
}

async function optionalProfilePhoto(formData: FormData): Promise<ValidatedProfilePhoto | null> {
  const value = formData.get("profilePhoto");
  if (!(value instanceof File) || value.size === 0) return null;
  return validateProfilePhoto(value);
}

export async function completeAthleteProfileAction(
  _previousState: AthleteProfileState,
  formData: FormData,
): Promise<AthleteProfileState> {
  const user = await requireRole("ATHLETE");
  const input = {
    bio: formData.get("bio"),
    sports: formData.getAll("sports"),
    experienceLevel: formData.get("experienceLevel"),
    locationLabel: formData.get("locationLabel"),
    latitude: formData.get("latitude") === null ? Number.NaN : Number(formData.get("latitude")),
    longitude: formData.get("longitude") === null ? Number.NaN : Number(formData.get("longitude")),
    goals: formData.get("goals"),
  };

  try {
    const photo = await optionalProfilePhoto(formData);
    await completeAthleteProfile(input, user, {
      upsert: (userId, profile) => prisma.$transaction(async (tx) => {
        await assertProfileMutationEligibility(tx, userId, "ATHLETE");
        await tx.athleteProfile.upsert({ where: { userId }, update: profile, create: { userId, ...profile } });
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
    return { error: profilePhotoError(error) };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/athletes/${user.id}`);
  redirect("/dashboard?notice=Athlete+profile+saved");
}
