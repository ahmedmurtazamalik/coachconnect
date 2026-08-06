import { z } from "zod";
import { trainingGoalSchema } from "../ai/schemas";

export const trainingPlanRequestSchema = z.object({
  bookingId: z.string().min(1),
  goal: trainingGoalSchema,
});

export type TrainingPlanRequest = z.input<typeof trainingPlanRequestSchema>;
