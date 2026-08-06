import { z } from "zod";

export const reviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().transform((value) => value || undefined),
});

export type ReviewInput = z.input<typeof reviewSchema>;
export type ParsedReviewInput = z.output<typeof reviewSchema>;
