import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { getAuthOptions } from "./config";

export async function requireUser() {
  const session = await getServerSession(getAuthOptions());
  if (!session?.user) redirect("/auth/sign-in");
  return session.user;
}

export async function requireRole(role: "ATHLETE" | "COACH") {
  const user = await requireUser();
  if (user.role !== role) redirect("/dashboard");
  return user;
}
