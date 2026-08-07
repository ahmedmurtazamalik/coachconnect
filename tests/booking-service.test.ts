import { describe, expect, it, vi } from "vitest";
import { cancelBooking, completeBooking, reserveBooking } from "@/src/features/bookings/service";

const now = new Date("2026-08-05T12:00:00.000Z");
const athlete = { id: "athlete-1", role: "ATHLETE" as const };
const coach = { id: "coach-1", role: "COACH" as const };
const openSlot = {
  id: "slot-1",
  coachId: "coach-1",
  startsAt: new Date("2026-08-06T12:00:00.000Z"),
  bookings: [],
  coach: { role: "COACH" as const, deletedAt: null, coachProfile: { userId: "coach-1", latitude: 31.5, longitude: 74.3 } },
};

describe("booking service contracts", () => {
  it("reserves an open future coach slot for an athlete", async () => {
    const create = vi.fn().mockResolvedValue({ id: "booking-1" });
    await reserveBooking({ slotId: "slot-1", goal: "Improve my shooting form" }, athlete, {
      findSlot: vi.fn().mockResolvedValue(openSlot),
      create,
    }, now);
    expect(create).toHaveBeenCalledWith({ athleteId: "athlete-1", coachId: "coach-1", slotId: "slot-1", goal: "Improve my shooting form", status: "REQUESTED" });
  });

  it("rejects a coach attempting to book", async () => {
    const create = vi.fn();
    await expect(reserveBooking({ slotId: "slot-1" }, coach, { findSlot: vi.fn(), create }, now)).rejects.toThrow("ATHLETE_ROLE_REQUIRED");
    expect(create).not.toHaveBeenCalled();
  });

  it.each([
    [null, "SLOT_NOT_FOUND"],
    [{ ...openSlot, retiredAt: new Date("2026-08-05T10:00:00.000Z") }, "SLOT_NOT_FOUND"],
    [{ ...openSlot, startsAt: new Date("2026-08-05T11:00:00.000Z") }, "SLOT_NOT_FUTURE"],
    [{ ...openSlot, bookings: [{ id: "booking-existing", status: "REQUESTED" as const }] }, "SLOT_ALREADY_BOOKED"],
    [{ ...openSlot, coach: { role: "ATHLETE" as const, deletedAt: null, coachProfile: null } }, "SLOT_COACH_INVALID"],
    [{ ...openSlot, coach: { role: "COACH" as const, deletedAt: new Date(), coachProfile: null } }, "SLOT_COACH_INVALID"],
    [{ ...openSlot, coach: { role: "COACH" as const, deletedAt: null, coachProfile: { userId: "coach-1", latitude: null, longitude: null } } }, "SLOT_COACH_INVALID"],
  ])("rejects an unavailable slot", async (slot, error) => {
    const create = vi.fn();
    await expect(reserveBooking({ slotId: "slot-1" }, athlete, { findSlot: vi.fn().mockResolvedValue(slot), create }, now)).rejects.toThrow(error);
    expect(create).not.toHaveBeenCalled();
  });

  it("lets an athlete atomically cancel only their own confirmed booking", async () => {
    const removeIfConfirmed = vi.fn().mockResolvedValue(true);
    await cancelBooking("booking-1", athlete, { removeIfConfirmed });
    expect(removeIfConfirmed).toHaveBeenCalledWith("booking-1", "athlete-1", expect.any(Date));
  });

  it("rejects a stale, completed, or foreign cancellation without deleting", async () => {
    const removeIfConfirmed = vi.fn().mockResolvedValue(false);
    await expect(cancelBooking("booking-1", athlete, { removeIfConfirmed })).rejects.toThrow("BOOKING_NOT_CANCELLABLE");
  });

  it("lets the booked coach atomically complete a confirmed booking", async () => {
    const markCompletedIfConfirmed = vi.fn().mockResolvedValue(true);
    await completeBooking("booking-1", coach, { markCompletedIfConfirmed });
    expect(markCompletedIfConfirmed).toHaveBeenCalledWith("booking-1", "coach-1", expect.any(Date));
  });

  it("rejects stale, completed, or foreign completion", async () => {
    const markCompletedIfConfirmed = vi.fn().mockResolvedValue(false);
    await expect(completeBooking("booking-1", coach, { markCompletedIfConfirmed })).rejects.toThrow("BOOKING_NOT_COMPLETABLE");
  });
});
