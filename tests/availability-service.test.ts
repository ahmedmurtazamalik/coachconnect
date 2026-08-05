import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { createAvailability, deleteAvailability } from "@/src/features/availability/service";

const now = new Date("2026-08-05T12:00:00.000Z");
const coach = { id: "coach-1", role: "COACH" as const };

describe("availability service", () => {
  it("enforces non-overlapping half-open slots in PostgreSQL", () => {
    const migration = readFileSync(resolve(process.cwd(), "prisma/migrations/20260805153000_enforce_availability_ranges/migration.sql"), "utf8");
    expect(migration).toContain("EXCLUDE USING GIST");
    expect(migration).toContain("tstzrange(\"starts_at\", \"ends_at\", '[)') WITH &&");
  });

  it("creates a valid future slot for its coach", async () => {
    const create = vi.fn().mockResolvedValue({ id: "slot-1" });
    await createAvailability(
      { startsAt: "2026-08-06T12:00:00.000Z", endsAt: "2026-08-06T13:00:00.000Z" },
      coach,
      { findOverlap: vi.fn().mockResolvedValue(null), create },
      now,
    );
    expect(create).toHaveBeenCalledWith("coach-1", expect.objectContaining({ startsAt: new Date("2026-08-06T12:00:00.000Z") }));
  });

  it("rejects athletes, past slots, and unsupported durations before writing", async () => {
    const create = vi.fn();
    const repository = { findOverlap: vi.fn(), create };

    await expect(createAvailability({ startsAt: "2026-08-06T12:00:00.000Z", endsAt: "2026-08-06T13:00:00.000Z" }, { id: "athlete-1", role: "ATHLETE" }, repository, now)).rejects.toThrow("COACH_ROLE_REQUIRED");
    await expect(createAvailability({ startsAt: "2026-08-05T11:00:00.000Z", endsAt: "2026-08-05T12:00:00.000Z" }, coach, repository, now)).rejects.toThrow("SLOT_MUST_BE_FUTURE");
    await expect(createAvailability({ startsAt: "2026-08-06T12:00:00.000Z", endsAt: "2026-08-06T12:15:00.000Z" }, coach, repository, now)).rejects.toThrow("SLOT_DURATION_INVALID");
    expect(create).not.toHaveBeenCalled();
  });

  it("rejects an overlapping range", async () => {
    const create = vi.fn();
    await expect(createAvailability(
      { startsAt: "2026-08-06T12:00:00.000Z", endsAt: "2026-08-06T13:00:00.000Z" },
      coach,
      { findOverlap: vi.fn().mockResolvedValue({ id: "existing" }), create },
      now,
    )).rejects.toThrow("SLOT_OVERLAPS");
    expect(create).not.toHaveBeenCalled();
  });

  it("atomically deletes only the coach's own future unbooked slot", async () => {
    const removeIfOwnedAndOpen = vi.fn().mockResolvedValue(true);
    await deleteAvailability("slot-1", coach, { removeIfOwnedAndOpen }, now);
    expect(removeIfOwnedAndOpen).toHaveBeenCalledWith("slot-1", "coach-1", now);
  });

  it("rejects stale, booked, missing, or foreign slot deletion", async () => {
    const removeIfOwnedAndOpen = vi.fn().mockResolvedValue(false);
    await expect(deleteAvailability("slot-1", coach, { removeIfOwnedAndOpen }, now)).rejects.toThrow("SLOT_NOT_REMOVABLE");
  });
});
