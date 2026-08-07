import { prisma } from "@/src/lib/prisma";
import { profilePhotoPath } from "@/src/features/profile-photos/paths";
import { athleteProfileSchema, type AthleteProfileInput } from "./schemas";

export type PublicAthleteProfile = {
  id: string;
  name: string;
  createdAt: Date;
  photoPath: string | null;
  profile: AthleteProfileInput | null;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    createdAt: Date;
    coachId: string;
    coachName: string;
  }>;
};

export async function getAthleteProfileForEditing(userId: string): Promise<AthleteProfileInput | null> {
  const profile = await prisma.athleteProfile.findUnique({
    where: { userId },
    select: { bio: true, sports: true, experienceLevel: true, locationLabel: true, goals: true },
  });
  return profile ? athleteProfileSchema.parse(profile) : null;
}

export async function getPublicAthleteProfile(userId: string): Promise<PublicAthleteProfile | null> {
  const athlete = await prisma.user.findFirst({
    where: { id: userId, role: "ATHLETE" },
    select: {
      id: true,
      name: true,
      createdAt: true,
      athleteProfile: { select: { bio: true, sports: true, experienceLevel: true, locationLabel: true, goals: true } },
      profilePhoto: { select: { contentHash: true } },
      athleteBookings: {
        where: { review: { isNot: null } },
        orderBy: { createdAt: "desc" },
        select: {
          coach: { select: { id: true, name: true } },
          review: { select: { id: true, rating: true, comment: true, createdAt: true } },
        },
      },
    },
  });
  if (!athlete) return null;

  return {
    id: athlete.id,
    name: athlete.name,
    createdAt: athlete.createdAt,
    photoPath: athlete.profilePhoto ? profilePhotoPath(athlete.id, athlete.profilePhoto.contentHash) : null,
    profile: athlete.athleteProfile ? athleteProfileSchema.parse(athlete.athleteProfile) : null,
    reviews: athlete.athleteBookings.flatMap((booking) => booking.review ? [{
      id: booking.review.id,
      rating: booking.review.rating,
      comment: booking.review.comment,
      createdAt: booking.review.createdAt,
      coachId: booking.coach.id,
      coachName: booking.coach.name,
    }] : []),
  };
}
