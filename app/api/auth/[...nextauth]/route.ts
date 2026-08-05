import NextAuth from "next-auth";
import { authOptions, getAuthOptions } from "@/src/features/auth/config";

const nextAuthHandler = NextAuth(authOptions);

function handler(...args: Parameters<typeof nextAuthHandler>) {
  getAuthOptions();
  return nextAuthHandler(...args);
}

export { handler as GET, handler as POST };
