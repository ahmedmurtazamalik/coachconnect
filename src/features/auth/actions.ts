"use server";

import { Prisma, UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { registrationAttemptAllowed } from "./rate-limit";
import { registerUser } from "./service";
import { registrationSchema } from "./schemas";

export type RegistrationState = { error?: string };

export async function registerAction(
  _previousState: RegistrationState,
  formData: FormData,
): Promise<RegistrationState> {
  const parsed = registrationSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { error: "Check your name, email, role, and 12-character password." };

  if (!registrationAttemptAllowed(parsed.data.email)) {
    return { error: "Too many account attempts. Please wait before trying again." };
  }

  try {
    await registerUser(parsed.data, {
      findByEmail: (email) => prisma.user.findUnique({ where: { email }, select: { id: true } }),
      create: (input) => prisma.user.create({
        data: { ...input, role: input.role === "COACH" ? UserRole.COACH : UserRole.ATHLETE },
        select: { id: true, email: true, name: true, role: true, passwordHash: true },
      }),
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_TAKEN") return { error: "An account with that email already exists." };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { error: "An account with that email already exists." };
    return { error: "Account creation failed. Please try again." };
  }

  redirect("/auth/sign-in?registered=1");
}
