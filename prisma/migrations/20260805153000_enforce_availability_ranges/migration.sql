-- PostgreSQL enforces the same half-open slot rules as the application.
CREATE EXTENSION IF NOT EXISTS "btree_gist";

ALTER TABLE "availability_slots"
  ADD CONSTRAINT "availability_slots_valid_duration"
  CHECK (
    "ends_at" >= "starts_at" + INTERVAL '30 minutes'
    AND "ends_at" <= "starts_at" + INTERVAL '3 hours'
  ),
  ADD CONSTRAINT "availability_slots_no_overlap"
  EXCLUDE USING GIST (
    "coach_id" WITH =,
    tstzrange("starts_at", "ends_at", '[)') WITH &&
  );
