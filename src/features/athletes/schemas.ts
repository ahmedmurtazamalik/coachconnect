import { z } from "zod";
import { coachLevels, coachSports } from "@/src/features/coaches/schemas";

export const athleteProfileSchema = z.object({
  bio: z.string().trim().min(30).max(1000),
  sports: z.array(z.enum(coachSports)).min(1).max(3),
  experienceLevel: z.enum(coachLevels),
  locationLabel: z.string().trim().min(2).max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  goals: z.string().trim().min(10).max(300),
});

export type AthleteProfileInput = z.infer<typeof athleteProfileSchema>;
