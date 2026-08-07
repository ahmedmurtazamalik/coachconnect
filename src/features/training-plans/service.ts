import type { AiClient } from "../ai/gemini";
import { trainingPlanSchema, type TrainingPlan } from "../ai/schemas";
import { trainingPlanRequestSchema, type TrainingPlanRequest } from "./schemas";

type PlanActor = { id: string; role: "ATHLETE" | "COACH" | "DUAL" };
type PlanRepository = {
  findBooking: (bookingId: string) => Promise<{
    id: string;
    athleteId: string;
  } | null>;
  save: (input: { bookingId: string; goal: string; plan: TrainingPlan }) => Promise<{ id: string }>;
};

export async function generateBookingTrainingPlan(
  actor: PlanActor,
  input: TrainingPlanRequest,
  repository: PlanRepository,
  ai: AiClient,
): Promise<{ id: string }> {
  if (actor.role !== "ATHLETE" && actor.role !== "DUAL") throw new Error("FORBIDDEN");
  const request = trainingPlanRequestSchema.parse(input);
  const booking = await repository.findBooking(request.bookingId);
  if (!booking || booking.athleteId !== actor.id) throw new Error("NOT_GENERATABLE");
  const generated = await ai.generateTrainingPlan(request.goal);
  const parsed = trainingPlanSchema.safeParse(generated);
  if (!parsed.success) throw new Error("INVALID_AI_RESPONSE");
  return repository.save({ ...request, plan: parsed.data });
}
