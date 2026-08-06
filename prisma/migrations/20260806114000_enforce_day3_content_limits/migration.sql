ALTER TABLE "training_plans"
  ALTER COLUMN "goal" TYPE VARCHAR(300),
  ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "reviews"
  ADD CONSTRAINT "reviews_rating_range" CHECK ("rating" BETWEEN 1 AND 5),
  ADD CONSTRAINT "reviews_comment_length" CHECK ("comment" IS NULL OR char_length("comment") <= 1000);
