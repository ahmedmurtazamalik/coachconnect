import { z } from "zod";

// Curated from widely participated Olympic and international federation sports.
// Source reference: https://olympics.com/en/sports/
export const coachSports = [
  "Basketball",
  "Football (Soccer)",
  "Cricket",
  "Tennis",
  "Swimming",
  "Running",
  "Cycling",
  "Volleyball",
  "Badminton",
  "Table Tennis",
  "Baseball",
  "Softball",
  "Rugby",
  "Hockey",
  "Golf",
  "Boxing",
  "Martial Arts",
  "Wrestling",
  "Gymnastics",
  "Weightlifting",
  "Strength",
  "Rowing",
  "Skiing",
  "Padel",
  "Yoga",
] as const;
export const coachLevels = ["Beginner", "Intermediate", "Advanced"] as const;
export const trainingFormats = ["ONLINE", "IN_PERSON"] as const;

export const coachSearchSchema = z.object({
  sport: z.enum(coachSports).optional(),
  keyword: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
  format: z.enum(trainingFormats).optional(),
  minPrice: z.coerce.number().min(0).max(500).optional(),
  maxPrice: z.coerce.number().min(0).max(500).optional(),
  priceSort: z.enum(["asc", "desc"]).optional(),
}).refine((filters) => filters.minPrice === undefined || filters.maxPrice === undefined || filters.minPrice <= filters.maxPrice, {
  message: "Minimum price cannot exceed maximum price.",
  path: ["minPrice"],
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
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  trainingFormats: z.array(z.enum(trainingFormats)).min(1).max(2),
  photoPath: z.string().regex(/^\/coaches\/coach-(0[1-9]|1[0-2])\.jpg$/),
});

export type CoachProfileInput = z.infer<typeof coachProfileSchema>;
