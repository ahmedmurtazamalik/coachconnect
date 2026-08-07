ALTER TABLE "profile_photos" ADD CONSTRAINT "profile_photos_content_hash_matches_data_check"
  CHECK ("content_hash" = encode(sha256("data"), 'hex'));
