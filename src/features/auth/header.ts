import { getServerSession } from "next-auth";
import { getAuthOptions } from "./config";

export async function getSiteHeaderUser() {
  const session = await getServerSession(getAuthOptions());
  if (!session?.user) return undefined;
  return { name: session.user.name, role: session.user.role };
}
