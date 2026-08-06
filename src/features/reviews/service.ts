import { reviewSchema, type ReviewInput, type ParsedReviewInput } from "./schemas";

type ReviewActor = { id: string; role: "ATHLETE" | "COACH" };

type ReviewRepository = {
  findBooking: (bookingId: string) => Promise<{
    id: string;
    athleteId: string;
    status: "CONFIRMED" | "COMPLETED";
    review: { id: string } | null;
  } | null>;
  create: (input: ParsedReviewInput) => Promise<{ id: string }>;
};

export async function submitReview(
  actor: ReviewActor,
  input: ReviewInput,
  repository: ReviewRepository,
): Promise<{ id: string }> {
  if (actor.role !== "ATHLETE") throw new Error("FORBIDDEN");
  const parsed = reviewSchema.parse(input);
  const booking = await repository.findBooking(parsed.bookingId);
  if (!booking || booking.athleteId !== actor.id || booking.status !== "COMPLETED") {
    throw new Error("NOT_REVIEWABLE");
  }
  if (booking.review) throw new Error("ALREADY_REVIEWED");
  return repository.create(parsed);
}
