import { describe, expect, it, vi } from "vitest";
import { submitReview } from "@/src/features/reviews/service";

describe("submitReview", () => {
  it("creates a review for the athlete's completed booking", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({
        id: "booking-1",
        athleteId: "athlete-1",
        status: "COMPLETED" as const,
        review: null,
      }),
      create: vi.fn().mockResolvedValue({ id: "review-1" }),
    };

    await expect(submitReview(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", rating: 5, comment: "Clear, practical coaching." },
      repository,
    )).resolves.toEqual({ id: "review-1" });

    expect(repository.create).toHaveBeenCalledWith({
      bookingId: "booking-1",
      rating: 5,
      comment: "Clear, practical coaching.",
    });
  });

  it("rejects reviews for another athlete's booking", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({
        id: "booking-1",
        athleteId: "athlete-2",
        status: "COMPLETED" as const,
        review: null,
      }),
      create: vi.fn(),
    };

    await expect(submitReview(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", rating: 4 },
      repository,
    )).rejects.toThrow("NOT_REVIEWABLE");

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("requires the booking to be completed", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({
        id: "booking-1",
        athleteId: "athlete-1",
        status: "CONFIRMED" as const,
        review: null,
      }),
      create: vi.fn(),
    };

    await expect(submitReview(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", rating: 4 },
      repository,
    )).rejects.toThrow("NOT_REVIEWABLE");

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rejects a second review for the same booking", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({
        id: "booking-1",
        athleteId: "athlete-1",
        status: "COMPLETED" as const,
        review: { id: "review-1" },
      }),
      create: vi.fn(),
    };

    await expect(submitReview(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", rating: 3 },
      repository,
    )).rejects.toThrow("ALREADY_REVIEWED");

    expect(repository.create).not.toHaveBeenCalled();
  });

  it("normalizes a blank optional comment", async () => {
    const repository = {
      findBooking: vi.fn().mockResolvedValue({
        id: "booking-1",
        athleteId: "athlete-1",
        status: "COMPLETED" as const,
        review: null,
      }),
      create: vi.fn().mockResolvedValue({ id: "review-1" }),
    };

    await submitReview(
      { id: "athlete-1", role: "ATHLETE" },
      { bookingId: "booking-1", rating: "5", comment: "   " },
      repository,
    );

    expect(repository.create).toHaveBeenCalledWith({
      bookingId: "booking-1",
      rating: 5,
      comment: undefined,
    });
  });

  it("rejects coach review attempts", async () => {
    const repository = {
      findBooking: vi.fn(),
      create: vi.fn(),
    };

    await expect(submitReview(
      { id: "coach-1", role: "COACH" },
      { bookingId: "booking-1", rating: 5 },
      repository,
    )).rejects.toThrow("FORBIDDEN");

    expect(repository.findBooking).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });
});
