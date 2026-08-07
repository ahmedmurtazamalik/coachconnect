import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { getAuthOptions } from "./config";

export async function requireUser() {
  const session = await getServerSession(getAuthOptions());
  if (!session?.user) redirect("/auth/sign-in");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, deletedAt: true },
  });
  if (!user || user.deletedAt) redirect("/auth/sign-in");

  return { ...session.user, id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function requireRole(role: "ATHLETE" | "COACH") {
  const user = await requireUser();
  if (user.role !== role && user.role !== "DUAL") redirect("/dashboard");
  return user;
}

export async function requireOnboardedRole(role: "ATHLETE" | "COACH") {
  const user = await requireRole(role);
  const profiles = await prisma.user.findUnique({
    where: { id: user.id },
    select: { athleteProfile: { select: { userId: true, latitude: true, longitude: true } }, coachProfile: { select: { userId: true, latitude: true, longitude: true } } },
  });
  const needsAthlete = user.role === "ATHLETE" || user.role === "DUAL";
  const needsCoach = user.role === "COACH" || user.role === "DUAL";
  const athleteIncomplete = !profiles?.athleteProfile || !Number.isFinite(profiles.athleteProfile.latitude) || !Number.isFinite(profiles.athleteProfile.longitude);
  const coachIncomplete = !profiles?.coachProfile || !Number.isFinite(profiles.coachProfile.latitude) || !Number.isFinite(profiles.coachProfile.longitude);
  if (!profiles || (needsAthlete && athleteIncomplete) || (needsCoach && coachIncomplete)) {
    redirect("/dashboard?onboarding=required");
  }
  return user;
}
