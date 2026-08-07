import type { CoachSearchIntent } from "@/src/features/ai/schemas";
import { coachProfileSchema, type CoachProfileInput, type CoachSearchFilters } from "./schemas";

type CoachSearchRecord = {
  name: string;
  headline: string;
  sports: readonly string[];
  specialties: readonly string[];
  coachingStyle: string;
  locationLabel?: string;
  hourlyRateCents?: number;
  trainingFormats?: readonly ("ONLINE" | "IN_PERSON")[];
};

type ProfileSlot = {
  startsAt: Date;
  retiredAt?: Date | null;
  bookings: readonly { status: "REQUESTED" | "CONFIRMED" | "DECLINED" | "CANCELLED_BY_ATHLETE" | "CANCELLED_BY_COACH" | "COMPLETED" }[];
};

export function summarizeRatings(ratings: readonly number[]) {
  return {
    rating: ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null,
    reviewCount: ratings.length,
  };
}

export function listBookableSlots<T extends ProfileSlot>(slots: readonly T[], now = new Date()): T[] {
  return slots
    .filter((slot) => !slot.retiredAt && slot.startsAt > now && !slot.bookings.some((booking) => booking.status === "REQUESTED" || booking.status === "CONFIRMED"))
    .sort((left, right) => left.startsAt.getTime() - right.startsAt.getTime());
}

export function filterCoachSummaries<T extends CoachSearchRecord>(
  coaches: readonly T[],
  filters: CoachSearchFilters,
): T[] {
  const keyword = filters.keyword?.toLocaleLowerCase();

  const filtered = coaches.filter((coach) => {
    if (filters.sport && !coach.sports.includes(filters.sport)) return false;
    if (filters.city && !coach.locationLabel?.toLocaleLowerCase().includes(filters.city.toLocaleLowerCase())) return false;
    if (filters.format && !coach.trainingFormats?.includes(filters.format)) return false;
    if (filters.minPrice !== undefined && (coach.hourlyRateCents ?? 0) < filters.minPrice * 100) return false;
    if (filters.maxPrice !== undefined && (coach.hourlyRateCents ?? Infinity) > filters.maxPrice * 100) return false;
    if (!keyword) return true;

    return [coach.name, coach.headline, coach.coachingStyle, ...coach.specialties]
      .some((value) => value.toLocaleLowerCase().includes(keyword));
  });
  return filters.priceSort ? filtered.sort((a, b) => filters.priceSort === "asc" ? (a.hourlyRateCents ?? 0) - (b.hourlyRateCents ?? 0) : (b.hourlyRateCents ?? 0) - (a.hourlyRateCents ?? 0)) : filtered;
}

export function filterCoachSummariesByIntent<T extends CoachSearchRecord & { levels: readonly string[] }>(
  coaches: readonly T[],
  intent: CoachSearchIntent,
): T[] {
  const style = intent.coachingStyle?.toLocaleLowerCase();
  const keywords = intent.keywords.map((keyword) => keyword.toLocaleLowerCase());

  return coaches.filter((coach) => {
    if (intent.sport && !coach.sports.includes(intent.sport)) return false;
    if (intent.level && !coach.levels.includes(intent.level)) return false;
    if (style && !coach.coachingStyle.toLocaleLowerCase().includes(style)) return false;

    const searchable = [coach.name, coach.headline, coach.coachingStyle, ...coach.sports, ...coach.specialties]
      .map((value) => value.toLocaleLowerCase());
    return keywords.every((keyword) => searchable.some((value) => value.includes(keyword)));
  });
}

type ProfileActor = {
  id: string;
  role: "ATHLETE" | "COACH" | "DUAL";
};

type CoachProfileRepository = {
  upsert: (userId: string, input: CoachProfileInput) => Promise<unknown>;
};

export async function completeCoachProfile(
  input: unknown,
  actor: ProfileActor,
  repository: CoachProfileRepository,
): Promise<void> {
  if (!["COACH", "DUAL"].includes(actor.role)) throw new Error("COACH_ROLE_REQUIRED");

  const profile = coachProfileSchema.parse(input);
  await repository.upsert(actor.id, profile);
}
