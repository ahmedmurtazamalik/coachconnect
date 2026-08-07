import type { Prisma } from "@prisma/client";

type Role = "ATHLETE" | "COACH";

function complete(profile: { latitude: number | null; longitude: number | null } | null) {
  return Boolean(profile && Number.isFinite(profile.latitude) && Number.isFinite(profile.longitude));
}

async function liveUser(tx: Prisma.TransactionClient, userId: string) {
  return tx.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      deletedAt: true,
      athleteProfile: { select: { latitude: true, longitude: true } },
      coachProfile: { select: { latitude: true, longitude: true } },
    },
  });
}

export async function assertOnboardedTransactionRole(tx: Prisma.TransactionClient, userId: string, role: Role) {
  const user = await liveUser(tx, userId);
  if (!user || user.deletedAt || (user.role !== role && user.role !== "DUAL")) throw new Error("ACTOR_NOT_ELIGIBLE");
  if ((user.role === "ATHLETE" || user.role === "DUAL") && !complete(user.athleteProfile)) throw new Error("ACTOR_NOT_ONBOARDED");
  if ((user.role === "COACH" || user.role === "DUAL") && !complete(user.coachProfile)) throw new Error("ACTOR_NOT_ONBOARDED");
  return user;
}

export async function assertProfileMutationEligibility(tx: Prisma.TransactionClient, userId: string, role: Role) {
  const user = await liveUser(tx, userId);
  if (!user || user.deletedAt || (user.role !== role && user.role !== "DUAL")) throw new Error("ACTOR_NOT_ELIGIBLE");
  const counterpartComplete = role === "COACH" ? complete(user.athleteProfile) : complete(user.coachProfile);
  if (user.role === "DUAL" && !counterpartComplete) throw new Error("COUNTERPART_PROFILE_REQUIRED");
  return user;
}
