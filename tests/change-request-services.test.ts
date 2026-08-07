import { describe, expect, it, vi } from "vitest";
import { approveBooking, cancelConfirmedBookingByCoach, reserveBooking } from "@/src/features/bookings/service";
import { completeAthleteProfile } from "@/src/features/athletes/service";
import { completeCoachProfile, filterCoachSummaries, listBookableSlots } from "@/src/features/coaches/service";

const coachProfile = {
  headline: "Patient strength coaching",
  bio: "A detailed coaching biography long enough for validation.",
  sports: ["Strength"] as const,
  specialties: ["Mobility"],
  levels: ["Beginner"] as const,
  coachingStyle: "Patient",
  hourlyRateCents: 5000,
  locationLabel: "Lahore, Pakistan",
  latitude: 31.5204,
  longitude: 74.3587,
  trainingFormats: ["ONLINE", "IN_PERSON"] as const,
  photoPath: "/coaches/coach-01.jpg",
};

describe("change request domain behavior", () => {
  it("allows DUAL users to act as both athlete and coach while coaches cannot become athletes", async () => {
    const upsert = vi.fn().mockResolvedValue(undefined);
    await completeCoachProfile(coachProfile, { id: "dual", role: "DUAL" }, { upsert });
    await completeAthleteProfile({
      bio: "An athlete biography long enough for validation.", sports: ["Strength"],
      experienceLevel: "Beginner", locationLabel: "Lahore", latitude: 31.52,
      longitude: 74.35, goals: "Improve overall strength",
    }, { id: "dual", role: "DUAL" }, { upsert });
    await expect(completeAthleteProfile({}, { id: "coach", role: "COACH" }, { upsert })).rejects.toThrow("ATHLETE_ROLE_REQUIRED");
  });

  it("creates a REQUESTED booking without accepting mock card data", async () => {
    const create = vi.fn().mockResolvedValue(undefined);
    await reserveBooking({ slotId: "slot", goal: "Form" }, { id: "dual", role: "DUAL" }, {
      findSlot: vi.fn().mockResolvedValue({ id: "slot", coachId: "coach", startsAt: new Date("2030-01-02"), bookings: [], coach: { role: "COACH", deletedAt: null, coachProfile: { userId: "coach", latitude: 31.5, longitude: 74.3 } } }),
      create,
    }, new Date("2030-01-01"));
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ status: "REQUESTED" }));
    expect(JSON.stringify(create.mock.calls)).not.toMatch(/card|cvc/i);
  });

  it("rejects a dual user requesting their own coaching slot", async () => {
    await expect(reserveBooking({ slotId: "slot" }, { id: "same-user", role: "DUAL" }, {
      findSlot: vi.fn().mockResolvedValue({ id: "slot", coachId: "same-user", startsAt: new Date("2030-01-02"), bookings: [], coach: { role: "DUAL", deletedAt: null, coachProfile: { userId: "same-user", latitude: 31.5, longitude: 74.3 } } }),
      create: vi.fn(),
    }, new Date("2030-01-01"))).rejects.toThrow("SELF_BOOKING_NOT_ALLOWED");
  });

  it("reopens a slot after historical declined or cancelled requests", () => {
    const startsAt = new Date("2030-01-02");
    const slots = [
      { id: "reopened", startsAt, bookings: [{ status: "CANCELLED_BY_ATHLETE" as const }] },
      { id: "retired", startsAt, retiredAt: new Date("2030-01-01"), bookings: [{ status: "CANCELLED_BY_COACH" as const }] },
      { id: "requested", startsAt, bookings: [{ status: "REQUESTED" as const }] },
    ];
    expect(listBookableSlots(slots, new Date("2030-01-01")).map(slot => slot.id)).toEqual(["reopened"]);
  });

  it("lets only the owning coach accept requests and cancel confirmed future sessions", async () => {
    const transition = vi.fn().mockResolvedValue(true);
    await approveBooking("booking", { id: "coach", role: "DUAL" }, { transition });
    expect(transition).toHaveBeenCalledWith("booking", "coach", "REQUESTED", "CONFIRMED", expect.any(Date));
    const cancel = vi.fn().mockResolvedValue(true);
    await cancelConfirmedBookingByCoach("booking", { id: "coach", role: "COACH" }, { cancel }, new Date("2030-01-01"));
    expect(cancel).toHaveBeenCalledWith("booking", "coach", new Date("2030-01-01"));
  });

  it("filters by city, format, price range and sorts by price", () => {
    const records = [
      { ...coachProfile, name: "B", headline: "Coach B", hourlyRateCents: 8000 },
      { ...coachProfile, name: "A", headline: "Coach A", hourlyRateCents: 4000 },
    ];
    expect(filterCoachSummaries(records, { city: "lahore", format: "ONLINE", minPrice: 30, maxPrice: 90, priceSort: "asc" }).map(x => x.name)).toEqual(["A", "B"]);
  });
});
