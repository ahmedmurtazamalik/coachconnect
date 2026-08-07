ALTER TABLE "profile_photos" ADD COLUMN "content_hash" CHAR(64);
UPDATE "profile_photos" SET "content_hash" = encode(sha256("data"), 'hex');
ALTER TABLE "profile_photos" ALTER COLUMN "content_hash" SET NOT NULL;
ALTER TABLE "profile_photos" ADD CONSTRAINT "profile_photos_content_hash_check"
  CHECK ("content_hash" ~ '^[0-9a-f]{64}$');
ALTER TABLE "profile_photos" ADD CONSTRAINT "profile_photos_signature_check"
  CHECK (
    ("mime_type" = 'image/png' AND substring("data" FROM 1 FOR 8) = decode('89504e470d0a1a0a', 'hex')) OR
    ("mime_type" = 'image/jpeg' AND substring("data" FROM 1 FOR 3) = decode('ffd8ff', 'hex')) OR
    ("mime_type" = 'image/webp' AND substring("data" FROM 1 FOR 4) = decode('52494646', 'hex') AND substring("data" FROM 9 FOR 4) = decode('57454250', 'hex'))
  );

ALTER TABLE "athlete_profiles" DROP CONSTRAINT "athlete_profiles_sports_check";
ALTER TABLE "athlete_profiles" ADD CONSTRAINT "athlete_profiles_sports_check"
  CHECK (
    cardinality("sports") BETWEEN 1 AND 3 AND
    "sports" <@ ARRAY['Basketball', 'Strength', 'Running']::TEXT[] AND
    (cardinality("sports") < 2 OR "sports"[1] <> "sports"[2]) AND
    (cardinality("sports") < 3 OR ("sports"[1] <> "sports"[3] AND "sports"[2] <> "sports"[3]))
  );
