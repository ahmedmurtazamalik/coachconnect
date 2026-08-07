import type { Prisma } from "@prisma/client";
import type { CoachSearchIntent } from "@/src/features/ai/schemas";
import { prisma } from "@/src/lib/prisma";
import { profilePhotoPath } from "@/src/features/profile-photos/paths";
import { coachProfileSchema, type CoachProfileInput, type CoachSearchFilters } from "./schemas";
import { filterCoachSummaries, listBookableSlots, summarizeRatings } from "./service";
import { hasValidCoordinates, isPublicAthlete } from "@/src/features/profiles/public-identity";

export type CoachSummary = {
  id: string;
  name: string;
  headline: string;
  hourlyRateCents: number;
  locationLabel: string;
  sports: string[];
  specialties: string[];
  levels: string[];
  coachingStyle: string;
  photoPath: string;
  latitude: number;
  longitude: number;
  trainingFormats: ("ONLINE" | "IN_PERSON")[];
  rating: number | null;
  reviewCount: number;
};

export function coachWhereFromIntent(intent: CoachSearchIntent): Prisma.CoachProfileWhereInput {
  const conditions: Prisma.CoachProfileWhereInput[] = [];
  if (intent.sport) conditions.push({ sports: { has: intent.sport } });
  if (intent.level) conditions.push({ levels: { has: intent.level } });
  if (intent.coachingStyle) conditions.push({ coachingStyle: { contains: intent.coachingStyle, mode: "insensitive" } });
  conditions.push(...intent.keywords.map((keyword): Prisma.CoachProfileWhereInput => {
    const lower = keyword.toLocaleLowerCase("en-US");
    const tagVariants = Array.from(new Set([
      keyword,
      lower,
      lower.toLocaleUpperCase("en-US"),
      lower.charAt(0).toLocaleUpperCase("en-US") + lower.slice(1),
      lower.replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("en-US")),
    ]));
    return {
      OR: [
        { headline: { contains: keyword, mode: "insensitive" } },
        { bio: { contains: keyword, mode: "insensitive" } },
        { locationLabel: { contains: keyword, mode: "insensitive" } },
        { coachingStyle: { contains: keyword, mode: "insensitive" } },
        { sports: { hasSome: tagVariants } },
        { specialties: { hasSome: tagVariants } },
        { levels: { hasSome: tagVariants } },
        { user: { name: { contains: keyword, mode: "insensitive" } } },
      ],
    };
  }));
  return conditions.length ? { AND: conditions } : {};
}

async function loadCoachSummaries(where: Prisma.CoachProfileWhereInput = {}): Promise<CoachSummary[]> {
  const profiles = await prisma.coachProfile.findMany({
    where: { AND: [where, { latitude: { not: null }, longitude: { not: null }, user: { deletedAt: null, role: { in: ["COACH", "DUAL"] } } }] },
    include: { user: { select: { name: true, profilePhoto: { select: { contentHash: true } } } } },
    orderBy: { user: { name: "asc" } },
  });

  const reviews = await prisma.review.findMany({
    where: { booking: { coachId: { in: profiles.map((profile) => profile.userId) } } },
    select: { rating: true, booking: { select: { coachId: true } } },
  });

  const summaries = profiles.flatMap((profile): CoachSummary[] => {
    if (!hasValidCoordinates(profile)) return [];
    const ratings = reviews.filter((review) => review.booking.coachId === profile.userId);
    return [{
      id: profile.userId,
      name: profile.user.name,
      headline: profile.headline,
      hourlyRateCents: profile.hourlyRateCents,
      locationLabel: profile.locationLabel,
      sports: profile.sports,
      specialties: profile.specialties,
      levels: profile.levels,
      coachingStyle: profile.coachingStyle,
      photoPath: profile.user.profilePhoto ? profilePhotoPath(profile.userId, profile.user.profilePhoto.contentHash) : profile.photoPath,
      latitude: profile.latitude,
      longitude: profile.longitude,
      trainingFormats: profile.trainingFormats,
      rating: ratings.length ? ratings.reduce((sum, review) => sum + review.rating, 0) / ratings.length : null,
      reviewCount: ratings.length,
    }];
  });

  return summaries;
}

export async function listCoachSummaries(filters: CoachSearchFilters): Promise<CoachSummary[]> {
  return filterCoachSummaries(await loadCoachSummaries(), filters);
}

export async function listCoachSummariesByIntent(intent: CoachSearchIntent): Promise<CoachSummary[]> {
  return loadCoachSummaries(coachWhereFromIntent(intent));
}

export type PublicCoachProfile = CoachSummary & {
  bio: string;
  levels: string[];
  slots: Array<{ id: string; startsAt: Date; endsAt: Date }>;
  reviews: Array<{ id: string; rating: number; comment: string | null; athleteId: string; athleteName: string; athleteAvailable: boolean; athletePhotoPath: string | null; createdAt: Date; sessionAt: Date }>;
};

export async function getPublicCoachProfile(coachId: string): Promise<PublicCoachProfile | null> {
  const profile = await prisma.coachProfile.findFirst({
    where: { userId: coachId, latitude: { not: null }, longitude: { not: null }, user: { deletedAt: null, role: { in: ["COACH", "DUAL"] } } },
    include: {
      user: {
        select: {
          name: true,
          profilePhoto: { select: { contentHash: true } },
          availability: {
            where: { retiredAt: null },
            include: { bookings: { select: { status: true } } },
            orderBy: { startsAt: "asc" },
          },
          coachBookings: {
            where: { review: { isNot: null } },
            include: {
              athlete: { select: { id: true, name: true, role: true, deletedAt: true, athleteProfile: { select: { latitude: true, longitude: true } }, profilePhoto: { select: { contentHash: true } } } },
              review: true,
              slot: { select: { startsAt: true } },
            },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });
  if (!profile || !hasValidCoordinates(profile)) return null;

  const reviews = profile.user.coachBookings.flatMap((booking) => {
    if (!booking.review) return [];
    const athleteAvailable = isPublicAthlete(booking.athlete);
    return [{
      id: booking.review.id,
      rating: booking.review.rating,
      comment: booking.review.comment,
      athleteId: athleteAvailable ? booking.athlete.id : "",
      athleteName: athleteAvailable ? booking.athlete.name : "Unavailable athlete",
      athleteAvailable,
      athletePhotoPath: athleteAvailable && booking.athlete.profilePhoto ? profilePhotoPath(booking.athlete.id, booking.athlete.profilePhoto.contentHash) : null,
      createdAt: booking.review.createdAt,
      sessionAt: booking.slot.startsAt,
    }];
  });
  const ratingSummary = summarizeRatings(reviews.map((review) => review.rating));
  const slots = listBookableSlots(profile.user.availability).map(({ id, startsAt, endsAt }) => ({ id, startsAt, endsAt }));

  return {
    id: profile.userId,
    name: profile.user.name,
    headline: profile.headline,
    bio: profile.bio,
    hourlyRateCents: profile.hourlyRateCents,
    locationLabel: profile.locationLabel,
    sports: profile.sports,
    specialties: profile.specialties,
    levels: profile.levels,
    coachingStyle: profile.coachingStyle,
    photoPath: profile.user.profilePhoto ? profilePhotoPath(profile.userId, profile.user.profilePhoto.contentHash) : profile.photoPath,
    latitude: profile.latitude,
    longitude: profile.longitude,
    trainingFormats: profile.trainingFormats,
    ...ratingSummary,
    slots,
    reviews,
  };
}

export type CoachProfileEdit = Omit<CoachProfileInput, "latitude" | "longitude"> & { latitude: number | null; longitude: number | null };

export async function getCoachProfileForEditing(userId: string): Promise<CoachProfileEdit | null> {
  const profile = await prisma.coachProfile.findUnique({
    where: { userId },
    select: {
      headline: true,
      bio: true,
      sports: true,
      specialties: true,
      levels: true,
      coachingStyle: true,
      hourlyRateCents: true,
      locationLabel: true,
      latitude: true,
      longitude: true,
      trainingFormats: true,
      photoPath: true,
    },
  });
  if (!profile) return null;
  const parsed = coachProfileSchema.safeParse({ ...profile, latitude: profile.latitude ?? 0, longitude: profile.longitude ?? 0 });
  return parsed.success ? { ...parsed.data, latitude: profile.latitude, longitude: profile.longitude } : null;
}

export async function hasCoachProfile(userId: string): Promise<boolean> {
  const profile = await prisma.coachProfile.findFirst({
    where: { userId, latitude: { not: null }, longitude: { not: null }, user: { deletedAt: null, role: { in: ["COACH", "DUAL"] } } },
    select: { latitude: true, longitude: true },
  });
  return hasValidCoordinates(profile);
}
