import { describe, expect, it } from "vitest";
import { listBookableSlots, summarizeRatings } from "@/src/features/coaches/service";

describe("public coach profile", () => {
  it("summarizes ratings without inventing an unrated score", () => {
    expect(summarizeRatings([])).toEqual({ rating: null, reviewCount: 0 });
    expect(summarizeRatings([5, 3, 4])).toEqual({ rating: 4, reviewCount: 3 });
  });

  it("returns only sorted future unbooked slots", () => {
    const now = new Date("2026-08-05T12:00:00.000Z");
    const slots = [
      { id: "later", startsAt: new Date("2026-08-07T12:00:00.000Z"), endsAt: new Date("2026-08-07T13:00:00.000Z"), bookings: [] },
      { id: "past", startsAt: new Date("2026-08-04T12:00:00.000Z"), endsAt: new Date("2026-08-04T13:00:00.000Z"), bookings: [] },
      { id: "booked", startsAt: new Date("2026-08-06T12:00:00.000Z"), endsAt: new Date("2026-08-06T13:00:00.000Z"), bookings: [{ status: "CONFIRMED" as const }] },
      { id: "first", startsAt: new Date("2026-08-06T09:00:00.000Z"), endsAt: new Date("2026-08-06T10:00:00.000Z"), bookings: [] },
    ];

    expect(listBookableSlots(slots, now).map((slot) => slot.id)).toEqual(["first", "later"]);
  });
});
