import { athleteProfileSchema, type AthleteProfileInput } from "./schemas";

type AthleteProfileActor = {
  id: string;
  role: "ATHLETE" | "COACH";
};

type AthleteProfileRepository = {
  upsert: (userId: string, input: AthleteProfileInput) => Promise<unknown>;
};

export async function completeAthleteProfile(
  input: unknown,
  actor: AthleteProfileActor,
  repository: AthleteProfileRepository,
): Promise<void> {
  if (actor.role !== "ATHLETE") throw new Error("ATHLETE_ROLE_REQUIRED");

  const profile = athleteProfileSchema.parse(input);
  await repository.upsert(actor.id, profile);
}
