import { prisma } from "@/src/lib/prisma";

export async function hasCoachProfile(userId: string): Promise<boolean> {
  const profile = await prisma.coachProfile.findUnique({
    where: { userId },
    select: { userId: true },
  });
  return profile !== null;
}
