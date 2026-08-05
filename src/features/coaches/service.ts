import { coachProfileSchema, type CoachProfileInput } from "./schemas";

type ProfileActor = {
  id: string;
  role: "ATHLETE" | "COACH";
};

type CoachProfileRepository = {
  upsert: (userId: string, input: CoachProfileInput) => Promise<unknown>;
};

export async function completeCoachProfile(
  input: unknown,
  actor: ProfileActor,
  repository: CoachProfileRepository,
): Promise<void> {
  if (actor.role !== "COACH") throw new Error("COACH_ROLE_REQUIRED");

  const profile = coachProfileSchema.parse(input);
  await repository.upsert(actor.id, profile);
}
