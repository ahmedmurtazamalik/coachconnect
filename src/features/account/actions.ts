"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/src/features/auth/guards";
import { prisma } from "@/src/lib/prisma";
import { hasValidCoordinates } from "@/src/features/profiles/public-identity";
import { roleAfterProfileDeletion, shouldDeletePhotoAfterProfileDeletion } from "./policy";

async function assertLiveUser(tx: Prisma.TransactionClient, userId: string, role?: "ATHLETE" | "DUAL") {
  const user = await tx.user.findUnique({ where: { id: userId }, select: { role: true, deletedAt: true } });
  if (!user || user.deletedAt || (role && user.role !== role)) throw new Error("ACCOUNT_STATE_CHANGED");
  return user;
}

export async function updateNameAction(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 100) redirect("/dashboard?notice=Name+must+be+2–100+characters");
  const updated = await prisma.user.updateMany({ where: { id: user.id, deletedAt: null }, data: { name } });
  if (updated.count !== 1) redirect("/auth/sign-in");
  revalidatePath("/dashboard"); redirect("/dashboard?notice=Name+updated");
}

export async function becomeDualAction() {
  const user = await requireUser();
  if (user.role !== "ATHLETE") redirect("/dashboard");
  await prisma.$transaction(async tx => {
    await assertLiveUser(tx, user.id, "ATHLETE");
    await tx.user.update({ where: { id: user.id }, data: { role: "DUAL" } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  redirect("/dashboard?notice=Complete+your+coach+profile");
}

export async function cancelCoachProfileSetupAction() {
  const user = await requireUser();
  if (user.role !== "DUAL") redirect("/dashboard");
  await prisma.$transaction(async tx => {
    const liveUser = await tx.user.findUnique({
      where: { id: user.id },
      select: {
        role: true,
        deletedAt: true,
        coachProfile: { select: { userId: true } },
        athleteProfile: { select: { latitude: true, longitude: true } },
      },
    });
    const athleteComplete = hasValidCoordinates(liveUser?.athleteProfile ?? null);
    if (!liveUser || liveUser.deletedAt || liveUser.role !== "DUAL" || liveUser.coachProfile || !athleteComplete) {
      throw new Error("COACH_SETUP_NOT_CANCELLABLE");
    }
    await tx.user.update({ where: { id: user.id }, data: { role: "ATHLETE" } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  revalidatePath("/dashboard");
  redirect("/dashboard?notice=Coach+profile+setup+cancelled");
}

export async function deleteCoachProfileAction() {
  const user = await requireUser();
  if (user.role !== "COACH" && user.role !== "DUAL") redirect("/dashboard");
  await prisma.$transaction(async tx => {
    const liveUser = await assertLiveUser(tx, user.id);
    const nextRole = roleAfterProfileDeletion(liveUser.role, "COACH");
    await tx.booking.updateMany({ where: { coachId: user.id, status: { in: ["REQUESTED", "CONFIRMED"] } }, data: { status: "CANCELLED_BY_COACH" } });
    await tx.availabilitySlot.updateMany({ where: { coachId: user.id }, data: { retiredAt: new Date() } });
    await tx.coachProfile.deleteMany({ where: { userId: user.id } });
    await tx.availabilitySlot.deleteMany({ where: { coachId: user.id, bookings: { none: {} } } });
    if (shouldDeletePhotoAfterProfileDeletion(liveUser.role, "COACH")) await tx.profilePhoto.deleteMany({ where: { userId: user.id } });
    if (nextRole !== liveUser.role) await tx.user.update({ where: { id: user.id }, data: { role: nextRole } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  revalidatePath("/coaches"); redirect("/dashboard?notice=Coach+profile+deleted.+Booking+history+was+preserved");
}

export async function deleteAthleteProfileAction() {
  const user = await requireUser();
  if (user.role !== "ATHLETE" && user.role !== "DUAL") redirect("/dashboard");
  await prisma.$transaction(async tx => {
    const liveUser = await assertLiveUser(tx, user.id);
    const nextRole = roleAfterProfileDeletion(liveUser.role, "ATHLETE");
    await tx.booking.updateMany({ where: { athleteId: user.id, status: { in: ["REQUESTED", "CONFIRMED"] } }, data: { status: "CANCELLED_BY_ATHLETE" } });
    await tx.athleteProfile.deleteMany({ where: { userId: user.id } });
    if (shouldDeletePhotoAfterProfileDeletion(liveUser.role, "ATHLETE")) await tx.profilePhoto.deleteMany({ where: { userId: user.id } });
    if (nextRole !== liveUser.role) await tx.user.update({ where: { id: user.id }, data: { role: nextRole } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  revalidatePath(`/athletes/${user.id}`);
  redirect("/dashboard?notice=Athlete+profile+deleted.+Booking+history+was+preserved");
}

export async function deleteAccountAction() {
  const user = await requireUser();
  const stamp = Date.now();
  await prisma.$transaction(async tx => {
    await assertLiveUser(tx, user.id);
    await tx.booking.updateMany({ where: { coachId: user.id, status: { in: ["REQUESTED", "CONFIRMED"] } }, data: { status: "CANCELLED_BY_COACH" } });
    await tx.booking.updateMany({ where: { athleteId: user.id, status: { in: ["REQUESTED", "CONFIRMED"] } }, data: { status: "CANCELLED_BY_ATHLETE" } });
    await tx.availabilitySlot.updateMany({ where: { coachId: user.id }, data: { retiredAt: new Date() } });
    await tx.coachProfile.deleteMany({ where: { userId: user.id } });
    await tx.athleteProfile.deleteMany({ where: { userId: user.id } });
    await tx.profilePhoto.deleteMany({ where: { userId: user.id } });
    await tx.availabilitySlot.deleteMany({ where: { coachId: user.id, bookings: { none: {} } } });
    await tx.user.update({ where: { id: user.id }, data: { name: "Deleted user", email: `deleted-${user.id}-${stamp}@invalid.local`, passwordHash: "ACCOUNT_DELETED", deletedAt: new Date() } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  revalidatePath("/coaches"); redirect("/auth/sign-in?deleted=1");
}
