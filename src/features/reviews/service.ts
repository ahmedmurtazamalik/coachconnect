import { reviewSchema, type ReviewInput, type ParsedReviewInput } from "./schemas";

type ReviewActor = { id: string; role: "ATHLETE" | "COACH" | "DUAL" };

type ReviewRepository = {
  findBooking: (bookingId: string) => Promise<{
    id: string;
    athleteId: string;
    status: "REQUESTED" | "CONFIRMED" | "DECLINED" | "CANCELLED_BY_ATHLETE" | "CANCELLED_BY_COACH" | "COMPLETED";
    review: { id: string } | null;
  } | null>;
  create: (input: ParsedReviewInput) => Promise<{ id: string }>;
};

export async function submitReview(
  actor: ReviewActor,
  input: ReviewInput,
  repository: ReviewRepository,
): Promise<{ id: string }> {
  if (actor.role !== "ATHLETE" && actor.role !== "DUAL") throw new Error("FORBIDDEN");
  const parsed = reviewSchema.parse(input);
  const booking = await repository.findBooking(parsed.bookingId);
  if (!booking || booking.athleteId !== actor.id || booking.status !== "COMPLETED") {
    throw new Error("NOT_REVIEWABLE");
  }
  if (booking.review) throw new Error("ALREADY_REVIEWED");
  return repository.create(parsed);
}
