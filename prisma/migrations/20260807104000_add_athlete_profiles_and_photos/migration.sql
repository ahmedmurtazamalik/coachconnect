CREATE TABLE "athlete_profiles" (
    "user_id" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "sports" TEXT[] NOT NULL,
    "experience_level" VARCHAR(40) NOT NULL,
    "location_label" VARCHAR(100) NOT NULL,
    "goals" VARCHAR(300) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "athlete_profiles_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "athlete_profiles_bio_length_check" CHECK (char_length("bio") BETWEEN 30 AND 1000),
    CONSTRAINT "athlete_profiles_sports_check" CHECK (cardinality("sports") >= 1 AND "sports" <@ ARRAY['Basketball', 'Strength', 'Running']::TEXT[]),
    CONSTRAINT "athlete_profiles_experience_level_check" CHECK ("experience_level" IN ('Beginner', 'Intermediate', 'Advanced')),
    CONSTRAINT "athlete_profiles_location_length_check" CHECK (char_length("location_label") BETWEEN 2 AND 100),
    CONSTRAINT "athlete_profiles_goals_length_check" CHECK (char_length("goals") BETWEEN 10 AND 300)
);

CREATE TABLE "profile_photos" (
    "user_id" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "mime_type" VARCHAR(20) NOT NULL,
    "byte_size" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profile_photos_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "profile_photos_mime_type_check" CHECK ("mime_type" IN ('image/png', 'image/jpeg', 'image/webp')),
    CONSTRAINT "profile_photos_byte_size_check" CHECK ("byte_size" BETWEEN 1 AND 768000),
    CONSTRAINT "profile_photos_data_length_check" CHECK (octet_length("data") = "byte_size")
);

CREATE INDEX "athlete_profiles_location_label_idx" ON "athlete_profiles"("location_label");

ALTER TABLE "athlete_profiles" ADD CONSTRAINT "athlete_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "profile_photos" ADD CONSTRAINT "profile_photos_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
