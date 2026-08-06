import type { AiClient } from "../ai/gemini";
import type { TrainingPlan } from "../ai/schemas";
import { trainingPlanRequestSchema, type TrainingPlanRequest } from "./schemas";

type PlanActor = { id: string; role: "ATHLETE" | "COACH" };
type PlanRepository = {
  findBooking: (bookingId: string) => Promise<{
    id: string;
    athleteId: string;
    trainingPlan: { id: string } | null;
  } | null>;
  create: (input: { bookingId: string; goal: string; plan: TrainingPlan }) => Promise<{ id: string }>;
};

export async function generateBookingTrainingPlan(
  actor: PlanActor,
  input: TrainingPlanRequest,
  repository: PlanRepository,
  ai: AiClient,
): Promise<{ id: string }> {
  if (actor.role !== "ATHLETE") throw new Error("FORBIDDEN");
  const request = trainingPlanRequestSchema.parse(input);
  const booking = await repository.findBooking(request.bookingId);
  if (!booking || booking.athleteId !== actor.id) throw new Error("NOT_GENERATABLE");
  if (booking.trainingPlan) throw new Error("ALREADY_GENERATED");
  const plan = await ai.generateTrainingPlan(request.goal);
  return repository.create({ ...request, plan });
}
