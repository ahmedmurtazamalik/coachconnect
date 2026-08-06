"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/src/features/auth/guards";
import { prisma } from "@/src/lib/prisma";
import { submitReview } from "./service";

export type ReviewState = { error?: string; success?: string };

export async function createReviewAction(
  bookingId: string,
  _previousState: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const actor = await requireRole("ATHLETE");
  let coachId: string | undefined;

  try {
    await submitReview(
      actor,
      {
        bookingId,
        rating: formData.get("rating") ?? "",
        comment: formData.get("comment")?.toString(),
      },
      {
        findBooking: async (id) => {
          const booking = await prisma.booking.findUnique({
            where: { id },
            select: { id: true, athleteId: true, coachId: true, status: true, review: { select: { id: true } } },
          });
          coachId = booking?.coachId;
          return booking;
        },
        create: (input) => prisma.review.create({
          data: {
            bookingId: input.bookingId,
            rating: input.rating,
            comment: input.comment ?? null,
          },
          select: { id: true },
        }),
      },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "ALREADY_REVIEWED") return { error: "This booking has already been reviewed." };
    if (error instanceof Error && error.message === "NOT_REVIEWABLE") return { error: "This booking is not eligible for review." };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { error: "This booking has already been reviewed." };
    return { error: "Choose a rating from 1 to 5 and keep the comment under 1,000 characters." };
  }

  revalidatePath("/dashboard");
  if (coachId) revalidatePath(`/coaches/${coachId}`);
  return { success: "Review published." };
}
