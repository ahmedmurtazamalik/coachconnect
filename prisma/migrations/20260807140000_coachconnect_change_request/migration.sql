CREATE TYPE "TrainingFormat" AS ENUM ('ONLINE', 'IN_PERSON');
ALTER TYPE "UserRole" ADD VALUE 'DUAL';
ALTER TYPE "BookingStatus" RENAME TO "BookingStatus_old";
CREATE TYPE "BookingStatus" AS ENUM ('REQUESTED', 'CONFIRMED', 'DECLINED', 'CANCELLED_BY_ATHLETE', 'CANCELLED_BY_COACH', 'COMPLETED');
ALTER TABLE "bookings" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "bookings" ALTER COLUMN "status" TYPE "BookingStatus" USING ("status"::text::"BookingStatus");
DROP TYPE "BookingStatus_old";
ALTER TABLE "users" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "coach_profiles" ADD COLUMN "latitude" DOUBLE PRECISION,
  ADD COLUMN "longitude" DOUBLE PRECISION,
  ADD COLUMN "training_formats" "TrainingFormat"[] NOT NULL DEFAULT ARRAY['IN_PERSON']::"TrainingFormat"[];
ALTER TABLE "athlete_profiles" ADD COLUMN "latitude" DOUBLE PRECISION,
  ADD COLUMN "longitude" DOUBLE PRECISION;
ALTER TABLE "availability_slots" ADD COLUMN "retired_at" TIMESTAMPTZ(3);
ALTER TABLE "coach_profiles" ADD CONSTRAINT "coach_profiles_valid_coordinates" CHECK (
  ("latitude" IS NULL AND "longitude" IS NULL) OR ("latitude" IS NOT NULL AND "longitude" IS NOT NULL AND "latitude" BETWEEN -90 AND 90 AND "longitude" BETWEEN -180 AND 180)
);
ALTER TABLE "athlete_profiles" ADD CONSTRAINT "athlete_profiles_valid_coordinates" CHECK (
  ("latitude" IS NULL AND "longitude" IS NULL) OR ("latitude" IS NOT NULL AND "longitude" IS NOT NULL AND "latitude" BETWEEN -90 AND 90 AND "longitude" BETWEEN -180 AND 180)
);
ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'REQUESTED';
DROP INDEX "bookings_slot_id_key";
DROP INDEX "bookings_slot_id_coach_id_key";
DROP INDEX "availability_slots_coach_id_starts_at_key";
-- Prisma cannot model partial unique indexes. Preserve both partial indexes in future migrations.
CREATE UNIQUE INDEX "availability_slots_active_coach_start_key"
  ON "availability_slots" ("coach_id", "starts_at")
  WHERE "retired_at" IS NULL;
-- Prisma cannot model this partial unique index. Preserve it in future migrations:
-- only REQUESTED/CONFIRMED bookings reserve a slot; historical rows may share it.
CREATE UNIQUE INDEX "bookings_active_slot_key" ON "bookings"("slot_id")
  WHERE "status" IN ('REQUESTED', 'CONFIRMED');
CREATE INDEX "bookings_slot_id_status_idx" ON "bookings"("slot_id", "status");
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_self_booking" CHECK ("athlete_id" <> "coach_id");
