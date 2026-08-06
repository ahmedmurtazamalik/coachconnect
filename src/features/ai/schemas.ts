import { z } from "zod";
import { coachLevels, coachSports } from "../coaches/schemas";

export const coachSearchPromptSchema = z.string().trim().min(3).max(250);
export const trainingGoalSchema = z.string().trim().min(10).max(300);

export const coachSearchIntentSchema = z.object({
  sport: z.enum(coachSports).optional(),
  level: z.enum(coachLevels).optional(),
  coachingStyle: z.string().trim().min(1).max(100).optional(),
  keywords: z.array(z.string().trim().min(1).max(50)).max(5),
}).strict();

export type CoachSearchIntent = z.infer<typeof coachSearchIntentSchema>;

const trainingSessionSchema = z.object({
  name: z.string().trim().min(1).max(120),
  durationMinutes: z.number().int().min(10).max(180),
  activities: z.array(z.string().trim().min(1).max(200)).min(1).max(6),
}).strict();

const trainingWeekSchema = z.object({
  week: z.number().int().min(1).max(4),
  focus: z.string().trim().min(1).max(200),
  sessions: z.array(trainingSessionSchema).min(1).max(3),
}).strict();

export const trainingPlanSchema = z.object({
  title: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(500),
  weeks: z.array(trainingWeekSchema).min(2).max(4),
}).strict().superRefine((plan, context) => {
  plan.weeks.forEach((week, index) => {
    if (week.week !== index + 1) {
      context.addIssue({
        code: "custom",
        message: "Week numbers must be consecutive and start at 1.",
        path: ["weeks", index, "week"],
      });
    }
  });
});

export type TrainingPlan = z.infer<typeof trainingPlanSchema>;
