import type { CoachSearchIntent } from "@/src/features/ai/schemas";
import { prisma } from "@/src/lib/prisma";
import { coachProfileSchema, type CoachProfileInput, type CoachSearchFilters } from "./schemas";
import { filterCoachSummaries, filterCoachSummariesByIntent, listBookableSlots, summarizeRatings } from "./service";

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
  rating: number | null;
  reviewCount: number;
};

export async function listCoachSummaries(filters: CoachSearchFilters): Promise<CoachSummary[]> {
  const profiles = await prisma.coachProfile.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { user: { name: "asc" } },
  });

  const reviews = await prisma.review.findMany({
    where: { booking: { coachId: { in: profiles.map((profile) => profile.userId) } } },
    select: { rating: true, booking: { select: { coachId: true } } },
  });

  const summaries = profiles.map((profile) => {
    const ratings = reviews.filter((review) => review.booking.coachId === profile.userId);
    return {
      id: profile.userId,
      name: profile.user.name,
      headline: profile.headline,
      hourlyRateCents: profile.hourlyRateCents,
      locationLabel: profile.locationLabel,
      sports: profile.sports,
      specialties: profile.specialties,
      levels: profile.levels,
      coachingStyle: profile.coachingStyle,
      photoPath: profile.photoPath,
      rating: ratings.length ? ratings.reduce((sum, review) => sum + review.rating, 0) / ratings.length : null,
      reviewCount: ratings.length,
    };
  });

  return filterCoachSummaries(summaries, filters);
}

export async function listCoachSummariesByIntent(intent: CoachSearchIntent): Promise<CoachSummary[]> {
  const summaries = await listCoachSummaries({});
  return filterCoachSummariesByIntent(summaries, intent);
}

export type PublicCoachProfile = CoachSummary & {
  bio: string;
  levels: string[];
  slots: Array<{ id: string; startsAt: Date; endsAt: Date }>;
  reviews: Array<{ id: string; rating: number; comment: string | null; athleteName: string; createdAt: Date }>;
};

export async function getPublicCoachProfile(coachId: string): Promise<PublicCoachProfile | null> {
  const profile = await prisma.coachProfile.findUnique({
    where: { userId: coachId },
    include: {
      user: {
        select: {
          name: true,
          availability: {
            include: { booking: { select: { id: true } } },
            orderBy: { startsAt: "asc" },
          },
          coachBookings: {
            where: { review: { isNot: null } },
            include: {
              athlete: { select: { name: true } },
              review: true,
            },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });
  if (!profile) return null;

  const reviews = profile.user.coachBookings.flatMap((booking) => booking.review ? [{
    id: booking.review.id,
    rating: booking.review.rating,
    comment: booking.review.comment,
    athleteName: booking.athlete.name,
    createdAt: booking.review.createdAt,
  }] : []);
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
    photoPath: profile.photoPath,
    ...ratingSummary,
    slots,
    reviews,
  };
}

export async function getCoachProfileForEditing(userId: string): Promise<CoachProfileInput | null> {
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
      photoPath: true,
    },
  });
  return profile ? coachProfileSchema.parse(profile) : null;
}

export async function hasCoachProfile(userId: string): Promise<boolean> {
  const profile = await prisma.coachProfile.findUnique({
    where: { userId },
    select: { userId: true },
  });
  return profile !== null;
}
