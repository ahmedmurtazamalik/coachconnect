import { z } from "zod";

export const coachSports = ["Basketball", "Strength", "Running"] as const;
export const coachLevels = ["Beginner", "Intermediate", "Advanced"] as const;

export const coachSearchSchema = z.object({
  sport: z.enum(coachSports).optional(),
  keyword: z.string().trim().max(100).optional(),
});

export type CoachSearchFilters = z.infer<typeof coachSearchSchema>;

export const coachProfileSchema = z.object({
  headline: z.string().trim().min(10).max(120),
  bio: z.string().trim().min(30).max(1200),
  sports: z.array(z.enum(coachSports)).min(1).max(3),
  specialties: z.array(z.string().trim().min(2).max(40)).min(1).max(5),
  levels: z.array(z.enum(coachLevels)).min(1).max(3),
  coachingStyle: z.string().trim().min(3).max(100),
  hourlyRateCents: z.number().int().min(1000).max(50000),
  locationLabel: z.string().trim().min(2).max(100),
  photoPath: z.string().regex(/^\/coaches\/coach-(0[1-9]|1[0-2])\.jpg$/),
});

export type CoachProfileInput = z.infer<typeof coachProfileSchema>;
