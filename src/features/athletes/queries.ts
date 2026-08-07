import { prisma } from "@/src/lib/prisma";
import { profilePhotoPath } from "@/src/features/profile-photos/paths";
import { athleteProfileSchema, type AthleteProfileInput } from "./schemas";
import { isPublicCoach } from "@/src/features/profiles/public-identity";

export type PublicAthleteProfile = {
  id: string;
  name: string;
  createdAt: Date;
  photoPath: string | null;
  profile: AthleteProfileInput;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    createdAt: Date;
    sessionAt: Date;
    coachId: string;
    coachName: string;
    coachAvailable: boolean;
  }>;
};

export type AthleteProfileEdit = Omit<AthleteProfileInput, "latitude" | "longitude"> & { latitude: number | null; longitude: number | null };

export async function getAthleteProfileForEditing(userId: string): Promise<AthleteProfileEdit | null> {
  const profile = await prisma.athleteProfile.findUnique({
    where: { userId },
    select: { bio: true, sports: true, experienceLevel: true, locationLabel: true, latitude: true, longitude: true, goals: true },
  });
  if (!profile) return null;
  const parsed = athleteProfileSchema.safeParse({ ...profile, latitude: profile.latitude ?? 0, longitude: profile.longitude ?? 0 });
  return parsed.success ? { ...parsed.data, latitude: profile.latitude, longitude: profile.longitude } : null;
}

export async function getPublicAthleteProfile(userId: string): Promise<PublicAthleteProfile | null> {
  const athlete = await prisma.user.findFirst({
    where: { id: userId, role: { in: ["ATHLETE", "DUAL"] }, deletedAt: null, athleteProfile: { isNot: null } },
    select: {
      id: true,
      name: true,
      createdAt: true,
      athleteProfile: { select: { bio: true, sports: true, experienceLevel: true, locationLabel: true, latitude: true, longitude: true, goals: true } },
      profilePhoto: { select: { contentHash: true } },
      athleteBookings: {
        where: { review: { isNot: null } },
        orderBy: { createdAt: "desc" },
        select: {
          coach: { select: { id: true, name: true, role: true, deletedAt: true, coachProfile: { select: { latitude: true, longitude: true } } } },
          review: { select: { id: true, rating: true, comment: true, createdAt: true } },
          slot: { select: { startsAt: true } },
        },
      },
    },
  });
  if (!athlete || !athlete.athleteProfile) return null;
  const profile = athleteProfileSchema.safeParse(athlete.athleteProfile);
  if (!profile.success) return null;

  return {
    id: athlete.id,
    name: athlete.name,
    createdAt: athlete.createdAt,
    photoPath: athlete.profilePhoto ? profilePhotoPath(athlete.id, athlete.profilePhoto.contentHash) : null,
    profile: profile.data,
    reviews: athlete.athleteBookings.flatMap((booking) => {
      if (!booking.review) return [];
      const coachAvailable = isPublicCoach(booking.coach);
      return [{
        id: booking.review.id,
        rating: booking.review.rating,
        comment: booking.review.comment,
        createdAt: booking.review.createdAt,
        sessionAt: booking.slot.startsAt,
        coachId: coachAvailable ? booking.coach.id : "",
        coachName: coachAvailable ? booking.coach.name : "Unavailable coach",
        coachAvailable,
      }];
    }),
  };
}
